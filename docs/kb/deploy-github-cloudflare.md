# 部署到 GitHub 与 Cloudflare：分清 Pages、Workers 和数据库

> 如果把全栈部署里的故障排一个最让人摸不着头脑排行榜，冠军十有八九是这一条：**明明所有文章都能顺利打开，排版漂漂亮亮，结果一点“登录”或者“收藏”就全网报红 404！** 其实你压根没做坏页面，是你拿“只管发传单的门卫”，去接本该让“后厨接口”处理的工作了。

静态文章能打开，和“账户系统、收藏同步、学习记录能不能跑”，根本是两套运转机制。

在上一篇我们已经把本地 Markdown 烧制成了 `docs/.vitepress/dist/` 静态成品包。这一步要把成品交上互联网，顺带弄明白：什么时候放进 **Cloudflare Pages** 就够了，什么时候像 XP Studio AI 这样带着用户和数据库的平台，必须走 **Cloudflare Workers + D1**。

## 一图看清 GitHub、构建与请求去向

先对齐下面这三条齿轮怎么咬合，哪怕以后你换成别的云平台，思路也是相通的：

<FlowSteps :steps="[
  { step: '1. 代码托管（GitHub）', title: '保管源码与版本档案的中央库', desc: '绝不把 dist 目录和秘密文件 .dev.vars 推上来。只传干净的 Markdown、Vue 组件、Worker 代码与数据库迁移文件。' },
  { step: '2. 云端打包构建（Build）', title: '自动拉取源码生成静态包与后端入口', desc: '按 package.json 执行 npm run docs:build 生成静态页面，并将 worker/ 入口和 wrangler.jsonc 里的数据库绑定打进运行时。' },
  { step: '3. 边缘请求分流（Routing）', title: '文章找静态资产，接口找后端 Worker', desc: '访客请求 /kb/xxx 时秒回静态 HTML；请求 /api/auth/me 时直接交由 Cloudflare Worker 去查 D1 数据库。' }
]" />

<ChatCompare
  bad-prompt="我网站本地打包好了，直接扔静态托管上怎么登录按钮一点就报错，快帮我重改登录接口！"
  bad-result="在本地静态预览里折腾半天修改接口路径，结果根本是因为预览服务器压根没启动 Workers 后端，所有 /api/* 请求全被当成了找不到的静态页面。"
  good-prompt="我打算区分纯静态文章预览和完整 Worker + D1 环境来排错。先对比 4188 纯静态端口和 8789 本地 Worker 端口访问 /api/health 的返回码，确认究竟是环境没起对还是代码写坏了。"
  good-result="一眼看出 4188 返回 404 HTML 回退页，而 8789 正常返回 200 JSON，两分钟定位环境边界，不走任何弯路。"
/>

## 静态知识库走 Pages {#静态知识库走-pages}

如果你做的只是一个纯阅读站——比如下载好模板的个人技术博客、课程讲义公开站、不需要账号跨设备登录的单机小工具集合——那根本不必费力气折腾后端架构，**Cloudflare Pages** 就能免费稳跑得很舒服。

在 Cloudflare Pages 里配置这类站点，核心就填三样：
- **关联仓库**：选择你的 GitHub 仓库与要发布的分支（通常是 `main`）；
- **构建命令**：填写 `npm run docs:build`；
- **输出目录**：填写 `docs/.vitepress/dist`。

只要推送一次代码，Pages 就在云端跑完构建，几分钟内生成公网可访问的高速静态网站，自带免费 HTTPS 证书和全球节点分发。

## 带账户的站点看 Workers {#带账户的站点看-workers}

一旦你的站进化到像 XP Studio AI 这样——既有上百页静态文章，又有登录注册、云端收藏、学习进度同步与管理员控制——纯静态托管立刻就够不着了，必须上 **Cloudflare Workers Static Assets + D1**。

打开咱们项目的 `wrangler.jsonc` 文件，核心秘密其实全写在这两段配置里：
1. **静态资产入口与路由优先级（`assets` 与 `run_worker_first`）**：告诉 Cloudflare 先把 `docs/.vitepress/dist/` 作为静态资源直接下发，但遇到 `/api/*` 开头的地址时，**优先交由 Worker 代码拦截执行**，千万别让静态页面兜底规则把 API 请求咽下去！
2. **D1 数据库绑定（`d1_databases`）**：把线上的云数据库标识和代码里的 `DB` 绑定名连起来；在自己电脑本地调试时，只需在终端按顺序运行建表迁移和本地 Worker 预览：

```bash
# 1. 给本地隔离的小测试库建好最新数据表结构
npm run db:migrate:local

# 2. 打包静态页面并启动带 Worker + D1 能力的本地预览（8789 端口）
npm run docs:build && npm run cf:dev -- --local
```

验证数据库通不通，不用猜，直接对本地测试库敲一条无害探路 SQL：

| 检查动作 | 看什么结果才算通 | 这说明什么 |
| --- | --- | --- |
| `SELECT 1 AS ok;`（本地或远程 D1 查询） | 返回一行 `ok: 1` | D1 数据库链路与凭据正常 |
| 打开 `http://127.0.0.1:8789/api/health` | 返回 `200` 与正常 JSON 状态 | Worker 后端路由接管成功，未跌落到静态 404 |

## 亲手复现那场经典的「404 乌龙」，听懂浏览器的报错 {#听懂浏览器的报错}

嘴上说十遍“静态预览没后端”，不如亲自打开浏览器 **Network（网络）** 面板拍四张现场对比照。你在自己电脑上同时观察 `4188`（纯静态 `docs:preview`）和 `8789`（完整 `cf:dev`），立刻豁然开朗：

### 左手边：在 4188 纯静态预览里访问 `/api/health`

因为 `docs:preview` 眼里根本没有 `worker/` 目录，它收到 `/api/health` 后，满磁盘翻找一个叫 `dist/api/health.html` 的文件——找不着，老老实实甩给你一个 **HTTP 404**，响应体还塞了一张美化过的网页“404 Not Found”页面！

<figure class="xp-field">
  <a href="/images/field/eng-h-static.png" target="_blank" rel="noopener" aria-label="打开原图，4188 静态预览请求 /api/health 返回 404"><img src="/images/field/eng-h-static.png" width="1320" height="720" alt="4188 静态预览请求 /api/health 返回 404" loading="lazy" decoding="async" /></a>
  <figcaption>对照现场 1 · 纯静态预览服务中请求 /api/health，Network 状态直接变红报 404。</figcaption>
</figure>

<figure class="xp-field">
  <a href="/images/field/eng-r-static.png" target="_blank" rel="noopener" aria-label="打开原图，4188 静态预览 /api/health 的 Response 是静态 HTML 页面而非 JSON"><img src="/images/field/eng-r-static.png" width="1320" height="720" alt="4188 静态预览 /api/health 的 Response 是静态 HTML 页面而非 JSON" loading="lazy" decoding="async" /></a>
  <figcaption>对照现场 2 · 切到 Response 标签一看究竟，服务器塞回来的是整套 HTML 报错页，而不是后端 JSON！前端拿它当 JSON 解析当场崩溃。</figcaption>
</figure>

### 右手边：切到 8789 本地 Worker 环境访问同一地址

到了启动完整的 `8789` 端口，请求 `/api/health` 直接被 Workers 路由稳稳截住、检查完数据库连通性，干净利落返回 **`200`** 和轻巧的 JSON 数据！

<figure class="xp-field">
  <a href="/images/field/eng-h-worker.png" target="_blank" rel="noopener" aria-label="打开原图，8789 Worker 环境请求 /api/health 返回 200"><img src="/images/field/eng-h-worker.png" width="1320" height="720" alt="8789 Worker 环境请求 /api/health 返回 200" loading="lazy" decoding="async" /></a>
  <figcaption>对照现场 3 · 在 cf:dev 8789 端口访问同一个 /api/health，请求标绿返回 200 OK。</figcaption>
</figure>

<figure class="xp-field">
  <a href="/images/field/eng-r-worker.png" target="_blank" rel="noopener" aria-label="打开原图，8789 Worker /api/health 返回正常 JSON 数据"><img src="/images/field/eng-r-worker.png" width="1320" height="720" alt="8789 Worker /api/health 返回正常 JSON 数据" loading="lazy" decoding="async" /></a>
  <figcaption>对照现场 4 · 点开 Response 面板，清清楚楚拿回后端接口返回的 JSON 结构，这才是混合架构该有的正确心跳。</figcaption>
</figure>

> **顺手拆一颗常见迷雾弹：别被 `favicon.ico` 吓一跳！**
> 每次开着 Network 面板刷新，你会发现浏览器常常顺手向根路径讨一次 `favicon.ico` 小图标。哪怕那个小图标返回了红色 404，只要你配了其它网页图标或者只是在本地测试，它压根不影响任何功能执行——查故障时盯紧真正发请求的 `/api/...` 或正文资源即可，别在 `favicon.ico` 上浪费半小时！

## 推送代码前先跑两步自检

准备把本地修改推上 GitHub 触发发布之前，先别急着点 Commit，过一遍这两步命令行检查能拦住九成的线上故障：

```bash
# 确认没有把 .dev.vars 或临时大包混入工作区
git status

# 确认静态站点能完整编译通过，不报死链或模板语法错
npm run docs:build
```

::: details 线上部署与数据库迁移的两条高压线
1. **代码推送不等于自动改库**：哪怕代码成功上线，只要加了新的数据表迁移（例如 `0002_*.sql`），也必须单独、且经过确认后用正式命令执行迁移，绝不能漏掉库结构更新直接把依赖新字段的代码放上去。
2. **线上 Secrets 独立存放**：`RESEND_API_KEY`、`TURNSTILE_SECRET_KEY`、`ADMIN_EMAILS` 这些私密变量只在 Cloudflare 安全控制台或 `wrangler secret put` 管理，绝不允许出现在 GitHub 仓库的 `wrangler.jsonc` 明文配置里！
:::

**延伸阅读**：[域名绑定、HTTPS 重定向与安全回退实战](/kb/deploy-domain-ops) ｜ [环境变量隔离：为什么前端藏不住密码](/kb/skill-security-env)

<details>
<summary>参考来源（核验日期：2026-12-25）</summary>

* Cloudflare Workers Static Assets 官方文档：https://developers.cloudflare.com/workers/static-assets/
* Cloudflare D1 Serverless SQL 官方文档：https://developers.cloudflare.com/d1/
* Cloudflare Wrangler CLI 配置与部署参考：https://developers.cloudflare.com/workers/wrangler/

</details>
