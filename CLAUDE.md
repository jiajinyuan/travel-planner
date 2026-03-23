# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

旅行方案定制工具：旅行顾问用来创建结构化定制游方案并导出专业 PDF 的本地工具。

## 开发命令

```bash
# 开发模式（需同时启动前后端）
node server.js          # 后端 API，http://127.0.0.1:3000
npm run dev:client      # Vite 前端，http://127.0.0.1:5173（代理到后端）

# 构建 & 生产
npm run build           # 构建前端到 dist/
node server.js          # 生产模式：同时提供前端静态文件和 API

# 测试
npm test                # 单元测试（vitest run）
npm run test:watch      # 监听模式
npm run test:e2e        # E2E 测试（Playwright）
```

## 架构概览

### 整体结构

- **前端**：Vue 3 + Vite + Element Plus + Pinia，单页应用
- **后端**：Express 5，提供 REST API 和 PDF 导出，`server.js` 为入口
- **存储**：本地 JSON 文件（无数据库），运行时自动创建存储目录

### 前端分层（`src/`）

| 层级 | 路径 | 职责 |
|------|------|------|
| Views | `src/views/` | 4 个页面：方案列表、方案编辑、模板、资源库 |
| Components | `src/components/` | 按页面分组（`plan-list/`、`plan-editor/`） |
| Stores | `src/stores/` | Pinia store，`planEditorStore` 是核心，持有编辑中的方案状态 |
| Services | `src/services/` | HTTP 客户端封装，对应各 API 路由 |
| Utils | `src/utils/` | 纯函数：normalizer、pricing、validators、pdfViewModel 等 |

### 后端分层（`api/`）

- `api/_shared.js`：文件 I/O 工具、路径常量、loadPlan/savePlan/loadTemplate 等核心操作
- `api/plans.js` / `api/templates.js` / `api/resources.js`：RESTful 路由
- `api/pdf.js`：`/preview/:planId`（HTML 预览）+ `/api/pdf/export/:planId`（Puppeteer 生成 PDF）

### 数据存储布局

```
data/
  plans/{planId}.json          # 每个方案一个文件
  templates/{templateId}.json  # 每个模板一个文件
  resources/
    hotels.json / attractions.json / vehicles.json / insurances.json

images/
  plans/{planId}/              # 方案相关图片
  templates/{templateId}/      # 模板相关图片
```

### 核心数据流

1. **方案数据**：`planNormalizer.js` 的 `normalizePlan()` 在读写两端都会调用，保证字段结构完整
2. **价格计算**：`pricing.js` 的 `calculatePricingSummary()` 在前端实时计算；PDF 只展示 sellPrice，不暴露 costPrice
3. **PDF 生成**：`pdfViewModel.js` 将 plan 转为展示模型 → `api/pdf.js` 渲染 HTML → Puppeteer 打印为 PDF
4. **模板复用**：保存/从模板创建时，`_shared.js` 中的 `replaceImageBase()` 会重写图片路径

### API 响应格式

所有 API 统一格式：`{ success: boolean, data: any, message: string }`

### 重要约定

- 所有 JSON 文件用 `writeJson()` 写入（格式化 + 换行结尾）
- `sanitizeId()` 防止路径穿越，ID 仅允许字母、数字、连字符、下划线
- 活动类型：`flight` / `car` / `hotel` / `attraction` / `custom`
- 报价类别：`flight` / `hotel` / `car` / `ticket` / `insurance` / `custom`
- Vite dev 模式下 `/api`、`/preview`、`/images` 均代理到 3000 端口
