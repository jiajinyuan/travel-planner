import fs from 'node:fs/promises';
import path from 'node:path';

import { createEmptyPlan, normalizePlan } from '../src/utils/planNormalizer.js';
import { createPlanId } from '../src/utils/planId.js';
import { calculatePricingSummary } from '../src/utils/pricing.js';

/** 返回北京时间（CST，UTC+8）的 ISO 8601 字符串，如 2026-03-24T15:30:00+08:00 */
export function nowCST() {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Shanghai' }).replace(' ', 'T') + '+08:00';
}

export const PROJECT_ROOT = process.cwd();
export const DATA_DIR = path.join(PROJECT_ROOT, 'data');
export const PLAN_DIR = path.join(DATA_DIR, 'plans');
export const TEMPLATE_DIR = path.join(DATA_DIR, 'templates');
export const RESOURCE_DIR = path.join(DATA_DIR, 'resources');
export const IMAGE_DIR = path.join(PROJECT_ROOT, 'images');
export const PLAN_IMAGE_DIR = path.join(IMAGE_DIR, 'plans');
export const TEMPLATE_IMAGE_DIR = path.join(IMAGE_DIR, 'templates');
export const RESOURCE_FILES = {
  hotels: path.join(RESOURCE_DIR, 'hotels.json'),
  attractions: path.join(RESOURCE_DIR, 'attractions.json'),
  vehicles: path.join(RESOURCE_DIR, 'vehicles.json'),
  insurances: path.join(RESOURCE_DIR, 'insurances.json'),
};

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

export function sanitizeId(value) {
  const sanitized = path.basename(String(value || '').trim());
  if (!/^[A-Za-z0-9_-]+$/.test(sanitized)) {
    throw new Error('ID 仅允许字母、数字、连字符、下划线');
  }
  return sanitized;
}

export function createId(prefix = 'item') {
  if (prefix === 'plan') {
    return createPlanId();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function ensureStorage() {
  await fs.mkdir(PLAN_DIR, { recursive: true });
  await fs.mkdir(TEMPLATE_DIR, { recursive: true });
  await fs.mkdir(RESOURCE_DIR, { recursive: true });
  await fs.mkdir(PLAN_IMAGE_DIR, { recursive: true });
  await fs.mkdir(TEMPLATE_IMAGE_DIR, { recursive: true });

  for (const resourcePath of Object.values(RESOURCE_FILES)) {
    try {
      await fs.access(resourcePath);
    } catch {
      await fs.writeFile(resourcePath, '[]\n', 'utf8');
    }
  }
}

export async function readJson(filePath, fallback = null) {
  try {
    const content = await fs.readFile(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== null) {
      return fallback;
    }
    throw error;
  }
}

export async function writeJson(filePath, data) {
  await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

export async function saveBuffer(filePath, buffer) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, buffer);
}

export async function removeIfExists(targetPath) {
  await fs.rm(targetPath, { recursive: true, force: true });
}

export async function copyIfExists(fromPath, toPath) {
  try {
    await fs.access(fromPath);
    await fs.cp(fromPath, toPath, { recursive: true });
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}

export function getPlanPath(id) {
  return path.join(PLAN_DIR, `${sanitizeId(id)}.json`);
}

export function getTemplatePath(id) {
  return path.join(TEMPLATE_DIR, `${sanitizeId(id)}.json`);
}

export function getPlanImagePath(id) {
  return path.join(PLAN_IMAGE_DIR, sanitizeId(id));
}

export function getTemplateImagePath(id) {
  return path.join(TEMPLATE_IMAGE_DIR, sanitizeId(id));
}

export async function listJsonDocuments(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.json'));
  const documents = await Promise.all(
    files.map(async (entry) => {
      const filePath = path.join(directory, entry.name);
      return readJson(filePath);
    }),
  );
  return documents.filter(Boolean);
}

function replaceImageBase(value, oldSegment, newSegment) {
  if (typeof value === 'string') {
    return value.replaceAll(oldSegment, newSegment);
  }

  if (Array.isArray(value)) {
    return value.map((item) => replaceImageBase(item, oldSegment, newSegment));
  }

  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        replaceImageBase(item, oldSegment, newSegment),
      ]),
    );
  }

  return value;
}

export function createPlanFromTemplate(template, planId) {
  const now = nowCST();
  const normalized = normalizePlan(template);
  const nextPlan = replaceImageBase(
    normalized,
    `images/templates/${template.templateId}`,
    `images/plans/${planId}`,
  );

  return normalizePlan({
    ...nextPlan,
    id: planId,
    templateId: undefined,
    templateName: undefined,
    createdAt: now,
    updatedAt: now,
  });
}

export function createTemplateFromPlan(plan, templateName) {
  const normalized = normalizePlan(plan);
  const templateId = createId('tpl');
  const template = replaceImageBase(
    normalized,
    `images/plans/${normalized.id}`,
    `images/templates/${templateId}`,
  );

  return {
    ...template,
    templateId,
    templateName: templateName || `${normalized.title || '未命名方案'}模板`,
    id: undefined,
    createdAt: undefined,
    updatedAt: nowCST(),
  };
}

export async function loadPlan(id) {
  const filePath = getPlanPath(id);
  const plan = await readJson(filePath);
  if (!plan) {
    throw new Error('PLAN_NOT_FOUND');
  }
  return normalizePlan(plan);
}

export async function savePlan(plan) {
  const normalized = normalizePlan(plan);
  const now = nowCST();
  const nextPlan = {
    ...normalized,
    createdAt: normalized.createdAt || now,
    updatedAt: now,
  };
  await writeJson(getPlanPath(nextPlan.id), nextPlan);
  return nextPlan;
}

export async function loadTemplate(id) {
  const template = await readJson(getTemplatePath(id));
  if (!template) {
    throw new Error('TEMPLATE_NOT_FOUND');
  }
  return template;
}

export async function saveTemplate(template) {
  const nextTemplate = {
    ...template,
    updatedAt: nowCST(),
  };
  await writeJson(getTemplatePath(nextTemplate.templateId), nextTemplate);
  return nextTemplate;
}

export async function listPlansWithSummary() {
  const plans = await listJsonDocuments(PLAN_DIR);
  return plans.map((plan) => {
    const normalized = normalizePlan(plan);
    const pricingSummary = calculatePricingSummary(normalized.pricingItems);

    return {
      id: normalized.id,
      title: normalized.title,
      startDate: normalized.startDate,
      endDate: normalized.endDate,
      adults: normalized.adults,
      elderly: normalized.elderly,
      children: normalized.children,
      updatedAt: normalized.updatedAt,
      totalSellPrice: pricingSummary.totalSellPrice,
      totalProfit: pricingSummary.totalProfit,
      dayCount: normalized.days.length,
    };
  });
}

export async function readResourceCategory(category) {
  const filePath = RESOURCE_FILES[category];
  if (!filePath) {
    throw new Error('RESOURCE_CATEGORY_INVALID');
  }
  return readJson(filePath, []);
}

export async function writeResourceCategory(category, items) {
  const filePath = RESOURCE_FILES[category];
  if (!filePath) {
    throw new Error('RESOURCE_CATEGORY_INVALID');
  }
  await writeJson(filePath, items);
}

export function createApiError(status, message, extra = {}) {
  const error = new Error(message);
  error.status = status;
  Object.assign(error, extra);
  return error;
}

export function sendSuccess(res, data, message = '') {
  res.json({ success: true, data, message });
}

export function sendError(res, error) {
  const status = error.status || 500;
  res.status(status).json({
    success: false,
    message: error.message || '服务器内部错误',
    ...(error.warnings ? { warnings: error.warnings } : {}),
  });
}

export function parseImportedPlan(rawContent) {
  const parsed = JSON.parse(rawContent);
  return normalizePlan(parsed);
}

export function createNewPlan(templateId = null) {
  const basePlan = createEmptyPlan();
  return {
    ...basePlan,
    title: templateId ? '从模板创建的新方案' : basePlan.title,
  };
}
