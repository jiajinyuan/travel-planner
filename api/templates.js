import express from 'express';
import fs from 'node:fs/promises';

import {
  copyIfExists,
  createApiError,
  createId,
  createPlanFromTemplate,
  createTemplateFromPlan,
  getPlanImagePath,
  getTemplatePath,
  getTemplateImagePath,
  listJsonDocuments,
  loadPlan,
  loadTemplate,
  savePlan,
  saveTemplate,
  sendSuccess,
  TEMPLATE_DIR,
} from './_shared.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const templates = await listJsonDocuments(TEMPLATE_DIR);
    sendSuccess(res, templates);
  } catch (error) {
    next(error);
  }
});

router.get('/:templateId', async (req, res, next) => {
  try {
    sendSuccess(res, await loadTemplate(req.params.templateId));
  } catch (error) {
    next(error.message === 'TEMPLATE_NOT_FOUND' ? createApiError(404, '模板不存在') : error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { planId, templateName, ...payload } = req.body || {};
    const template = planId
      ? createTemplateFromPlan(await loadPlan(planId), templateName)
      : {
          ...payload,
          templateId: payload.templateId,
          templateName: templateName || payload.templateName || '未命名模板',
        };

    const saved = await saveTemplate(template);

    if (planId) {
      await copyIfExists(getPlanImagePath(planId), getTemplateImagePath(saved.templateId));
    }

    sendSuccess(res, saved, '模板创建成功');
  } catch (error) {
    next(error);
  }
});

router.put('/:templateId', async (req, res, next) => {
  try {
    const template = await saveTemplate({
      ...req.body,
      templateId: req.params.templateId,
    });
    sendSuccess(res, template, '模板保存成功');
  } catch (error) {
    next(error);
  }
});

router.delete('/:templateId', async (req, res, next) => {
  try {
    const templateId = req.params.templateId;
    await Promise.all([
      fs.rm(getTemplateImagePath(templateId), { recursive: true, force: true }),
      fs.rm(getTemplatePath(templateId), { force: true }),
    ]);
    sendSuccess(res, true, '模板删除成功');
  } catch (error) {
    next(error);
  }
});

router.post('/:templateId/create-plan', async (req, res, next) => {
  try {
    const template = await loadTemplate(req.params.templateId);
    const planId = req.body?.id || createId('plan');
    const plan = await savePlan(createPlanFromTemplate(template, planId));
    await copyIfExists(getTemplateImagePath(req.params.templateId), getPlanImagePath(planId));
    sendSuccess(res, plan, '已从模板创建方案');
  } catch (error) {
    next(error);
  }
});

export default router;
