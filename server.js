import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';

import plansRouter from './api/plans.js';
import templatesRouter from './api/templates.js';
import resourcesRouter from './api/resources.js';
import pdfRouter from './api/pdf.js';
import { ensureStorage, IMAGE_DIR, sendError } from './api/_shared.js';

const app = express();
const port = process.env.PORT || 3000;
const distDir = path.join(process.cwd(), 'dist');

await ensureStorage();

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/images', express.static(IMAGE_DIR));

app.use('/api/plans', plansRouter);
app.use('/api/templates', templatesRouter);
app.use('/api/resources', resourcesRouter);
app.use('/', pdfRouter);

app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' }, message: '' });
});

try {
  await fs.access(distDir);
  app.use(express.static(distDir));
  app.get(/^\/(?!api|preview).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
} catch {
  app.get('/', (_req, res) => {
    res.send(
      [
        '<html><body style="font-family:Arial,sans-serif;padding:24px;">',
        '<h1>Travel Planner API</h1>',
        '<p>前端开发环境请访问 Vite 页面，后端接口默认运行在 3000 端口。</p>',
        '<p>健康检查：<a href="/api/health">/api/health</a></p>',
        '</body></html>',
      ].join(''),
    );
  });
}

app.use((error, _req, res, _next) => {
  sendError(res, error);
});

export const server = app.listen(port, () => {
  console.log(`Travel Planner server listening at http://127.0.0.1:${port}`);
});
