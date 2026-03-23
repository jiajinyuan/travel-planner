import express from 'express';
import multer from 'multer';
import path from 'node:path';

import {
  copyIfExists,
  createApiError,
  createId,
  createNewPlan,
  getPlanImagePath,
  getPlanPath,
  getTemplateImagePath,
  listPlansWithSummary,
  loadPlan,
  loadTemplate,
  parseImportedPlan,
  readJson,
  removeIfExists,
  sanitizeId,
  saveBuffer,
  savePlan,
  sendSuccess,
  nowCST,
} from './_shared.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(_req, file, cb) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(createApiError(400, '只允许上传图片文件'));
    }
  },
});

router.get('/', async (_req, res, next) => {
  try {
    sendSuccess(res, await listPlansWithSummary());
  } catch (error) {
    next(error);
  }
});

router.get('/:id/export-json', async (req, res, next) => {
  try {
    const plan = await loadPlan(req.params.id);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(plan.id)}.json"`,
    );
    res.send(`${JSON.stringify(plan, null, 2)}\n`);
  } catch (error) {
    next(error.message === 'PLAN_NOT_FOUND' ? createApiError(404, '方案不存在') : error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    sendSuccess(res, await loadPlan(req.params.id));
  } catch (error) {
    next(error.message === 'PLAN_NOT_FOUND' ? createApiError(404, '方案不存在') : error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, templateId = null } = req.body || {};
    let plan;

    if (templateId) {
      const template = await loadTemplate(templateId);
      const id = createId('plan');
      const templatePlan = {
        ...template,
        id,
        title: title || template.title || template.templateName || '新方案',
      };
      plan = await savePlan(templatePlan);
      await copyIfExists(getTemplateImagePath(templateId), getPlanImagePath(id));
    } else {
      plan = await savePlan({
        ...createNewPlan(),
        id: createId('plan'),
        title: title || '新方案',
      });
    }

    sendSuccess(res, plan, '方案创建成功');
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const id = sanitizeId(req.params.id);
    const payload = req.body || {};
    if (payload.id && payload.id !== id) {
      throw createApiError(400, '方案 ID 不允许修改');
    }

    const plan = await savePlan({
      ...payload,
      id,
    });
    sendSuccess(res, plan, '方案保存成功');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = sanitizeId(req.params.id);
    await removeIfExists(getPlanPath(id));
    await removeIfExists(getPlanImagePath(id));
    sendSuccess(res, true, '方案删除成功');
  } catch (error) {
    next(error);
  }
});

router.post('/:id/duplicate', async (req, res, next) => {
  try {
    const source = await loadPlan(req.params.id);
    const duplicatedId = createId('plan');
    const duplicatedPlan = await savePlan({
      ...source,
      id: duplicatedId,
      title: `${source.title || '未命名方案'} - 副本`,
      createdAt: nowCST(),
    });
    await copyIfExists(getPlanImagePath(source.id), getPlanImagePath(duplicatedId));
    sendSuccess(res, duplicatedPlan, '方案复制成功');
  } catch (error) {
    next(error.message === 'PLAN_NOT_FOUND' ? createApiError(404, '方案不存在') : error);
  }
});

router.post('/:id/activity-images', uploadImage.single('file'), async (req, res, next) => {
  try {
    const planId = sanitizeId(req.params.id);
    if (!req.file) throw createApiError(400, '请上传图片文件');

    const ext = path.extname(req.file.originalname).toLowerCase() || '.jpg';
    const filename = `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    await saveBuffer(path.join(getPlanImagePath(planId), filename), req.file.buffer);

    sendSuccess(res, `images/plans/${planId}/${filename}`, '上传成功');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/activity-images', async (req, res, next) => {
  try {
    const planId = sanitizeId(req.params.id);
    const { path: imgPath } = req.body || {};

    const expectedPrefix = `images/plans/${planId}/`;
    if (!imgPath || !imgPath.startsWith(expectedPrefix)) {
      throw createApiError(400, '无效的图片路径');
    }
    const filename = imgPath.slice(expectedPrefix.length);
    if (!/^[A-Za-z0-9_.-]+$/.test(filename) || filename.includes('..')) {
      throw createApiError(400, '无效的文件名');
    }

    await removeIfExists(path.join(getPlanImagePath(planId), filename));
    sendSuccess(res, true, '删除成功');
  } catch (error) {
    next(error);
  }
});

router.post('/import', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw createApiError(400, '请上传 JSON 文件');
    }

    const conflictMode = req.body?.conflictMode || 'ask';
    const importedPlan = parseImportedPlan(req.file.buffer.toString('utf8'));
    const sourceId = sanitizeId(importedPlan.id || createId('plan'));
    const existingPlan = await readJson(getPlanPath(sourceId), null);

    if (existingPlan && conflictMode === 'ask') {
      throw createApiError(409, '方案 ID 已存在，请选择覆盖或另存为新方案', {
        warnings: ['方案 ID 冲突'],
      });
    }

    const finalId = existingPlan && conflictMode === 'newId' ? createId('plan') : sourceId;
    const plan = await savePlan({
      ...importedPlan,
      id: finalId,
    });

    sendSuccess(res, { plan, warnings: ['导入成功，如图片缺失请手动复制图片目录'] }, '导入成功');
  } catch (error) {
    next(error);
  }
});

export default router;
