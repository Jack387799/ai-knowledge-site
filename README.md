<a href="https://xpstudioai.bond/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/cover-dark.svg">
    <img width="100%" src=".github/readme/cover-light.svg" alt="XP Studio AI 个人知识库 · 学会提问，动手编程，把数学画出来。">
  </picture>
</a>

<p align="center">
  <strong><a href="https://xpstudioai.bond/">访问网站 ↗</a></strong> · <a href="https://xpstudioai.bond/kb/">知识库</a> · <a href="https://xpstudioai.bond/tools/">工具导航</a> · <a href="https://xpstudioai.bond/prompts/square">提示词广场</a>
</p>

**XP Studio AI** 是我的个人学习网站。我在这里记录怎样用 AI 写网页、备课和做数学演示。你可以直接读教程、改提示词、做实验。公开内容无需登录，想跨设备同步收藏和学习进度时再登录就好。

## 两处切线都水平，为什么一处是山顶，一处是谷底？

打开[数学实验室](https://xpstudioai.bond/edu/math-lab)，选「导数与切线斜率」，保留默认的三次函数。依次点 **−1、0、1**，观察斜率，再把滑块向左右微调。

<a href="https://xpstudioai.bond/edu/math-lab">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/tangent-dark.png">
    <img width="100%" src=".github/readme/tangent-light.png" alt="数学实验室操作截图。切点在原点时，橙色切线向右下方倾斜，斜率为负一。">
  </picture>
</a>

在 −1 附近，曲线先升后降。在 1 附近，它先降后升。只看切点那一刻的斜率，两个答案都是零。**把视线挪到切点两边，差别就出来了。**

试着把这个发现讲给 AI 听。打开[费曼学习法自测教练](https://xpstudioai.bond/prompts/square?prompt=le-03)，在「知识点」里填入 `导数与极值`，复制到常用的 AI 对话框，附上自己的解释，让它追问你。

## 带着一个问题来

| 想做的事 | 从这里开始 |
| --- | --- |
| AI 写得头头是道，怎么查出它编的数字？ | [核对一份 AI 生成的报告](https://xpstudioai.bond/kb/ai-verification)，逐条追到原始出处。 |
| 没写过代码，能做个自己用的小工具吗？ | [做一个番茄钟](https://xpstudioai.bond/kb/02-quick-start)，把网页存成一个文件，试试暂停、重置和刷新。 |
| 学生都会套公式，怎么判断他们真懂了？ | [设计课堂提问](https://xpstudioai.bond/edu/teacher-design)，再把一道题[做成可拖动的演示](https://xpstudioai.bond/kb/project-edu-tools)。 |

想继续探索？从[智能体如何调用工具](https://xpstudioai.bond/agent/)读起，或到 [AI + 教育](https://xpstudioai.bond/edu/)试试错题分析和分层作业设计。

## 在本地运行

在仓库根目录执行以下命令，打开终端显示的地址即可预览文章和交互组件。

```sh
npm ci
npm run docs:dev
```

用 `npm run docs:build` 生成静态文件，再用 `npm run docs:preview` 预览构建结果。静态预览不提供 `/api/*`，仅查看公开内容无需配置云服务。

<details>
<summary><strong>开发者指南 · 源码入口与本地 API 联调</strong></summary>

| 从哪里读代码 | 用到了什么 |
| --- | --- |
| [文章](docs/kb/) · [教育专区](docs/edu/) · [主题组件](docs/.vitepress/theme/components/) | VitePress、Vue 3、TypeScript 和 SVG |
| [工具与提示词数据](docs/data/) · [导航配置](docs/.vitepress/config.mts) | 结构化数据、站内搜索与目录 |
| [API 路由](worker/routes/) · [数据迁移](migrations/) | Cloudflare Workers Static Assets、D1、Turnstile 与 Resend |

需要测试账户和同步功能时，先构建网站，在独立的本地测试环境中执行以下命令。

```sh
npm run db:migrate:local
npm run cf:dev -- --local --ip 127.0.0.1 --infer-origin-from-routes=false
```

在 Wrangler 给出的本地地址下访问 `/api/health` 检查数据库连接，访问 `/api/auth/me` 查看当前会话。更改页面后重新构建静态文件。邮件与人机验证使用独立的测试配置，请勿提交本地凭据、数据库快照或会话信息。

</details>
