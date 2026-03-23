import express from 'express';

import {
  createApiError,
  createId,
  readResourceCategory,
  sendSuccess,
  writeResourceCategory,
} from './_shared.js';

const router = express.Router();

router.get('/:category', async (req, res, next) => {
  try {
    sendSuccess(res, await readResourceCategory(req.params.category));
  } catch (error) {
    next(
      error.message === 'RESOURCE_CATEGORY_INVALID'
        ? createApiError(400, '资源分类不存在')
        : error,
    );
  }
});

router.post('/:category', async (req, res, next) => {
  try {
    const items = await readResourceCategory(req.params.category);
    const nextItem = { id: createId('res'), ...req.body };
    items.push(nextItem);
    await writeResourceCategory(req.params.category, items);
    sendSuccess(res, nextItem, '资源创建成功');
  } catch (error) {
    next(
      error.message === 'RESOURCE_CATEGORY_INVALID'
        ? createApiError(400, '资源分类不存在')
        : error,
    );
  }
});

router.put('/:category/:id', async (req, res, next) => {
  try {
    const items = await readResourceCategory(req.params.category);
    const index = items.findIndex((item) => item.id === req.params.id);
    if (index < 0) {
      throw createApiError(404, '资源不存在');
    }
    items[index] = { ...items[index], ...req.body, id: req.params.id };
    await writeResourceCategory(req.params.category, items);
    sendSuccess(res, items[index], '资源保存成功');
  } catch (error) {
    next(
      error.message === 'RESOURCE_CATEGORY_INVALID'
        ? createApiError(400, '资源分类不存在')
        : error,
    );
  }
});

router.delete('/:category/:id', async (req, res, next) => {
  try {
    const items = await readResourceCategory(req.params.category);
    const nextItems = items.filter((item) => item.id !== req.params.id);
    await writeResourceCategory(req.params.category, nextItems);
    sendSuccess(res, true, '资源删除成功');
  } catch (error) {
    next(
      error.message === 'RESOURCE_CATEGORY_INVALID'
        ? createApiError(400, '资源分类不存在')
        : error,
    );
  }
});

export default router;
