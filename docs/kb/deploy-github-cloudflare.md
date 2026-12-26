# 网页能打开，登录却返回 404

> 你把构建产物上传了，首页和文章都好好的。直到点开个人中心，才发现浏览器请求的登录接口也被当成了网页。

先看仓库里有几种东西。只发布文章和浏览器里的小工具，一份静态目录就够了。若站点还会读写云端收藏，就要有处理请求的程序和对应的数据服务。

<FlowSteps :steps="[
  {step:'源文件',title:'GitHub 仓库',desc:'代码、文章和锁文件。不要放本机数据或密钥。'},
  {step:'构建',title:'生成可访问的页面',desc:'VitePress 把 Markdown 和组件打包成静态目录。'},
  {step:'请求',title:'看路径由谁响应',desc:'文章取静态文件，本站的 /api/ 请求交给 Worker。'}
]" />

## 本地先交两份答卷

在项目根目录打开 `package.json`。本例里 `docs:build` 对应 `vitepress build docs`。别人的仓库可能把站点放在根目录，先读脚本再填构建参数。

```bash
git status --short --branch
npm run docs:build
npm run docs:preview
```

打开终端打印的本机地址。先点进一篇文章，再用浏览器刷新这篇文章。要是从首页能点进去，刷新却报错，要查的是子路径和托管端的 HTML 解析规则。

**这一步只证明静态部分能读。** 如果仓库像本站一样已有 Worker，另外打开一个终端，在隔离的本地测试环境里启动它。

```bash
npm run cf:dev -- --local
```

`--local` 让 Wrangler 不连接远程绑定，但应用代码仍可能向外发请求。发信和第三方调用要另行隔离，别只看命令里的 local。

含 D1 的项目测试业务功能前要先准备好本地表。本站的 `npm run db:migrate:local` 只用于本地，运行前仍要核对测试库和现有数据。练习用静态站无需照抄这部分。

## 实拍一次最容易误判的 404

先把「网站坏了」这句话拆成两个能在地址栏里验证的问题。一个问它能不能把番茄钟文章交给我，另一个问它能不能执行一条很小的数据库查询。

下面是同一份构建产物在本机的两种打开方式。静态预览这次用 `4188`，Worker 用 `8789`。换到你的电脑，以终端实际显示的端口为准。复制路径时只取端口后面的部分。

| 要打开的路径 | 静态预览 | 本地 Worker |
| --- | --- | --- |
| `/kb/02-quick-start` | 200，HTML 文章 | 200，HTML 文章 |
| `/images/field/timer.png` | 200，PNG | 200，PNG |
| `/api/health` | 404，错误页 | 200，JSON |

### 第一次，先找对那条红字

打开 Chrome 开发者工具，选「网络 / Network」，让筛选条件留在「全部 / All」。在地址栏打开静态预览下的 `/api/health`，然后在网络面板的 Filter 框里填 `health`。

如果你习惯只看 Fetch/XHR，这次可能看不到。直接从地址栏访问会产生一次页面导航，列表里可以显示成 document。选中这行，点「标头 / Headers」，看最上面的地址和状态。

<figure class="xp-field">
  <a href="/images/field/eng-h-static.png" target="_blank" rel="noopener" aria-label="打开原图，Chrome 网络面板中 4188 端口的 GET api/health 返回 404 Not Found"><img src="/images/field/eng-h-static.png" width="1320" height="720" alt="Chrome 网络面板中 4188 端口的 GET api/health 返回 404 Not Found" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 请求到了静态预览。网址的最后一段拼对了，提供内容的服务却不处理这条接口。</figcaption>
</figure>

再切到「响应 / Response」。从正文里找 `<title>`。这里返回了知识库的 404 网页。若前端把它当 JSON 读取，控制台还可能出现关于尖括号的解析错误。别为了消掉后一条报错就把解析失败都当成空数据。

<figure class="xp-field">
  <a href="/images/field/eng-r-static.png" target="_blank" rel="noopener" aria-label="打开原图，静态预览返回 HTML，页面标题是 404 和站点名称"><img src="/images/field/eng-r-static.png" width="1320" height="720" alt="静态预览返回 HTML，页面标题是 404 和站点名称" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 看见熟悉的站名很有用，它告诉你收到了哪一个站点的错误页。</figcaption>
</figure>

### 第二次，保持路径不动，只换服务

这次访问 Worker 端口下的同一路径。仍然点击 `health` 那一行，往下看响应头中的 `Content-Type`。

<figure class="xp-field">
  <a href="/images/field/eng-h-worker.png" target="_blank" rel="noopener" aria-label="打开原图，本地 Worker 的 GET api/health 状态为 200，响应头为 application/json"><img src="/images/field/eng-h-worker.png" width="1320" height="720" alt="本地 Worker 的 GET api/health 状态为 200，响应头为 application/json" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 把端口、状态码和响应类型连起来看。这里已经接到了能处理接口的程序。</figcaption>
</figure>

<figure class="xp-field">
  <a href="/images/field/eng-r-worker.png" target="_blank" rel="noopener" aria-label="打开原图，本地健康接口响应里 ok 为 true，状态 healthy，数据库字段 d1-connected"><img src="/images/field/eng-r-worker.png" width="1320" height="720" alt="本地健康接口响应里 ok 为 true，状态 healthy，数据库字段 d1-connected" loading="lazy" decoding="async" /></a>
  <figcaption>操作截图 · 这里只证明本机的健康检查通过。截图中的时间随请求改变。</figcaption>
</figure>

右上角还有红色计数。清空筛选框后，本次直接打开 Worker 接口时另有一条 `favicon.ico` 的 404。它是浏览器请求站点小图标的结果。看着一个红点就断言数据库连不上，会把排查方向带偏。

### 为什么显示数据库已连接，仍然不能宣布登录成功？

本站处理健康检查的代码只需要执行 `SELECT 1 AS ok`。即使登录所需的业务表尚未建全，这条简单查询也可能成功。

想进一步验证，应该把下面几次测试分开记录。只用隔离的本机测试数据，别给真实用户发邮件。

| 你想证明什么 | 最小检查 | 仍不能证明什么 |
| --- | --- | --- |
| 接口路由可达 | 健康检查返回约定的 JSON | 账户存在、能登录 |
| 访客会话处理正常 | 新开未登录窗口，查看 `/api/auth/me` 的访客结果 | 已登录用户能同步 |
| 测试账户能保存收藏 | 登录测试账户，添加一项，再重新读取 | 另一账户能否被正确隔离 |
| 数据按账户区分 | 两个独立测试浏览器，各用自己的测试账户查看 | 线上环境配置正确 |

若你在做纯静态读书笔记站，前两条静态文件的检查已经足以开始检查排版。别为了让一个根本没设计过的接口变绿，临时增加账户服务。

[Chrome 网络面板操作](https://developer.chrome.com/docs/devtools/network) · [Workers 本机开发](https://developers.cloudflare.com/workers/local-development/) · [D1 本机开发](https://developers.cloudflare.com/d1/best-practices/local-development/)

## 把源文件交给 GitHub 前

新项目可在 GitHub 的 New repository 页面创建空仓库。确认可见范围，再决定谁能看到源码。已有项目直接检查当前分支和远程关联，别重复初始化。

```bash
git status --short
git diff --stat
git diff --cached --name-only
```

暂存清单里出现本机环境文件、数据库快照或包含账号的截图，先停下来。忽略规则不会自动移走已跟踪的文件。

选定文件后逐项暂存，在独立分支提交。推送前先核对目标仓库的构建规则，有的分支会触发预览或正式发布。

## 静态知识库走 Pages

在 Cloudflare 控制台进入 Workers & Pages，创建应用，选择继续使用 Pages，导入已有 Git 仓库。进入构建设置后，检查 VitePress 预设和你实际的目录是否吻合。

| 项目 | 本例的静态副本 | 怎么核对 |
| --- | --- | --- |
| 根目录 | 仓库根目录 | 能找到 package.json |
| 构建命令 | `npm run docs:build` | 本机运行过 |
| 输出目录 | `docs/.vitepress/dist` | 里面有 index.html 和 assets |
| 生产分支 | 由仓库维护者指定 | 确认推送到哪条分支会影响读者 |

提交部署设置会产生外部发布。先确认内容允许公开，别拿真实用户资料做第一次尝试。

### 一个会让目录多出一层的填法

想象现场有两张便签。一张写「从仓库根目录开始」，另一张写「交付 docs/.vitepress/dist」。拼起来刚好找到成品。

现在把第一张换成「从 docs 开始」，第二张没换。按相对路径拼，就会去找 `docs/docs/.vitepress/dist`。更早一步还可能找不到根目录里的 `package.json`。

在构建日志里从第一条失败信息往前读，确认当时所在的目录、实际运行的脚本、输出目录内有没有 `index.html`。这三处一致以后，再去检查域名。改域名不能让一个没生成的目录出现。

GitHub 保存代码和版本，托管服务负责从某次提交生成可访问的内容。打开仓库看到最新文章，只能说明那份源码在仓库中。正式站点还要核对**实际生效的部署**使用了哪条提交。

## 带账户的站点看 Workers

XP Studio AI 的 `wrangler.jsonc` 同时声明了静态资源目录和 `worker/index.ts`。`run_worker_first` 让 `/api/*` 优先进入 Worker。D1 绑定给程序提供数据库，单独复制 `dist` 不会复制这些能力。

若维护的是已经建好的 Worker，在 Workers & Pages 选中对应项目，依次检查 Settings、Builds 和仓库关联。配置文件的服务名称要和所选 Worker 对得上。不要为了消除报错擅自换数据库标识或域名。

<ChatCompare bad-prompt="网站能开了，你帮我发布。" bad-result="只检查了首页，遗漏接口和真实部署分支。" good-prompt="只读检查构建脚本、静态目录和接口入口。列出本机可以验证的 URL，标明哪些仍需授权。不要连接生产库或发布。" good-result="先验证文章直达和刷新，再在本机检查健康接口、访客会话和测试账户的收藏回读。" />

## 听懂浏览器的报错

打开开发者工具的 Network，刷新页面，找到相应请求。先看状态码，再看响应类型和前几个字符。排查时不要分享 Cookie 或完整请求头。

- **接口 200，内容以 HTML 开头。** 可能回到了应用首页。检查是否误用了静态预览地址，再查路由优先级。
- **静态资源 404。** 核对构建目录、部署根目录和站点基础路径，别先去改数据库。
- **健康检查异常。** 看本地迁移是否应用、绑定名是否匹配。没有确认前不要操作远程数据库。
- **样式还是旧的。** 对照部署记录的提交编号，再核对浏览器请求的资源文件，区分构建版本和缓存。

```text
给我一份发布前核对单。只读，不推送、不部署、不修改任何云端配置。
分开写静态页面、接口、会话和数据读写。
每项写清本机测试路径、预期现象、失败时首先查看的位置。
没有实际运行过的项目请写“未测”。
```

[回到本地构建](/kb/deploy-build-local) · [继续了解域名](/kb/deploy-domain-ops)

::: details 官方文档 · 2026-12-26 核对
[Pages 与 VitePress](https://developers.cloudflare.com/pages/framework-guides/deploy-a-vitepress-site/) · [Workers 静态资源](https://developers.cloudflare.com/workers/static-assets/) · [已有 Worker 连接 Git](https://developers.cloudflare.com/workers/ci-cd/builds/) · [Wrangler 配置](https://developers.cloudflare.com/workers/wrangler/configuration/)
:::
