# Travel Planner

本项目是一个本地运行的旅行方案定制工具，支持：

- 方案列表与编辑
- 行程安排、报价明细、说明与须知维护
- 模板管理与资源库
- JSON 导入导出
- 客户版 HTML 预览与 PDF 导出

## 环境要求

- Node.js 18+
- npm 9+

## 安装依赖

```bash
npm install
```

## 启动方式

前端开发：

```bash
npm run dev:client
```

后端服务：

```bash
npm run dev:server
```

访问地址：

- 前端开发环境：`http://127.0.0.1:5173`
- 后端服务：`http://127.0.0.1:3000`

## 构建

```bash
npm run build
```

构建后，运行生产服务：

```bash
node server.js
```

访问地址：`http://127.0.0.1:3000`

## 测试

```bash
npm test
```

端到端测试：

```bash
npm run test:e2e
```

说明：

- 端到端测试默认访问已运行的构建服务：`http://127.0.0.1:3000`
- 当前 Playwright 配置使用系统已安装的 Edge 浏览器执行测试，无需额外下载 Chromium

## 目录说明

- `src/`：Vue 前端
- `api/`：Express 路由与本地数据处理
- `data/`：本地 JSON 数据
- `images/`：方案和模板图片目录
- `image/docs/`：需求与设计文档
