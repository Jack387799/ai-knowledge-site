# XP Studio AI 知识库

公开教程、工具导航、提示词和数学实验都能直接使用。VitePress 生成静态资源，Cloudflare Worker 处理 `/api/*`。登录后，收藏、阅读历史、学习进度、计划和实验记录可存入 D1。

## 本地查看

初次启动先用项目锁文件安装依赖，再构建页面。

```bash
npm ci
npm run docs:build
```

### 同时检查前端和 API

在隔离的本地开发环境中使用测试配置。首次使用本地库或增加迁移后，先确认本地数据状态，再应用本地迁移。以下命令仅用于本机。

```bash
npm run db:migrate:local
npm run cf:dev -- --local --ip 127.0.0.1 --infer-origin-from-routes=false
```

打开终端打印的地址，访问 `/api/health` 检查本地 D1。访问 `/api/auth/me` 检查会话，再打开首页、文章和 `/account/`。静态资源来自 `docs/.vitepress/dist`，修改页面后重新构建。

本地库不含生产用户。验证登录要使用本地测试账户。测试环境不要加载生产邮件或人机验证凭据，不要把本地配置、数据库快照或会话信息加入 Git。

### 只改文章和样式

- `npm run docs:dev` 提供 VitePress 热更新。
- `npm run docs:preview` 查看构建后的静态页面。此进程没有 Worker，访问会话与统计接口可能返回 404。联调请使用上面的本地 Worker。

## 项目入口

| 路径 | 维护内容 |
| --- | --- |
| `docs/index.md`、`docs/.vitepress/` | 首页、主题、组件、导航与搜索 |
| `docs/kb/`、`docs/agent/`、`docs/edu/` | 内容、课堂练习、交互图解 |
| `docs/data/`、`docs/tools/`、`docs/prompts/` | 工具与模板目录。保留已有提示词 ID 和收藏键 |
| `docs/account/`、`docs/admin/` | 个人中心与管理入口 |
| `worker/index.ts`、`worker/routes/`、`worker/lib/` | 接口、认证、人机验证、邮件 |
| `migrations/`、`wrangler.jsonc` | D1 迁移和 Worker 静态资源、路由、绑定 |

发布前另行确认目标分支、环境和数据操作范围。单独发布静态目录无法提供站内账户接口。
