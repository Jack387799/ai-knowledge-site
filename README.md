<a href="https://xpstudioai.bond/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/cover-dark.svg">
    <img width="100%" src=".github/readme/cover-light.svg" alt="XP Studio AI · 个人 AI 知识库，写给每一个想弄懂 AI 的人">
  </picture>
</a>

<p align="center">
  <strong><a href="https://xpstudioai.bond/">访问网站 ↗</a></strong> · <a href="https://xpstudioai.bond/kb/">知识库</a> · <a href="https://xpstudioai.bond/tools/">工具导航</a> · <a href="https://xpstudioai.bond/prompts/square">提示词广场</a>
</p>

**XP Studio AI 是我为大家整理的中文 AI 知识库。** 我用日常例子和交互图解，帮刚接触 AI 的人看懂它怎么工作，学会向它提问，也知道怎样判断回答靠不靠谱。

公开教程不要求编程基础，免登录就能读。第一次来，可以从[零基础学习路线](https://xpstudioai.bond/kb/roadmap)开始，或直接挑一个感兴趣的问题。

## 你想先弄懂什么？

| 你可能遇到的问题 | 推荐阅读 |
| --- | --- |
| 大模型、Token、上下文是什么意思？ | [AI 名词速查](https://xpstudioai.bond/kb/glossary) · [为什么聊久了会忘记开头](https://xpstudioai.bond/kb/ai-tokens-context) |
| 为什么查不到 AI 引用的那篇论文？ | [认识 AI 幻觉](https://xpstudioai.bond/kb/ai-boundaries) · [核实回答和出处](https://xpstudioai.bond/kb/ai-verification) |
| 同一份资料，怎样问才能得到有用的回答？ | [把问题说清楚](https://xpstudioai.bond/prompts/) · [带着问题读长文](https://xpstudioai.bond/kb/ai-search-reading) |
| 想让 AI 根据自己的笔记回答，怎么做？ | [用自己的资料搭知识库](https://xpstudioai.bond/kb/ai-rag-kb) |
| 想拿 AI 做点实用的事，从哪开始？ | [整理会议纪要](https://xpstudioai.bond/kb/office-efficiency) · [做一个网页番茄钟](https://xpstudioai.bond/kb/02-quick-start) |

## AI 说「已添加到日历」，日程就建好了吗？

> 把明晚七点的读书会加到日历，提前十分钟提醒我。

读懂这句话，AI 就能帮你写出一条日程。要把它存进你的日历，还得能调用日历工具，并且有你的授权。这也是[智能体（Agent）](https://xpstudioai.bond/agent/)可以帮忙的地方。

**怎么知道它做到了？** 打开日历，看看明天 19:00 有没有「读书会」，提醒时间是不是 18:50。

<a href="https://xpstudioai.bond/kb/01-basics">
  <picture>
    <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset=".github/readme/ai-mobile-dark.png">
    <source media="(max-width: 600px)" srcset=".github/readme/ai-mobile-light.png">
    <source media="(prefers-color-scheme: dark)" srcset=".github/readme/ai-dark.png">
    <img width="100%" src=".github/readme/ai-light.png" alt="站内交互图解，从理解语言、生成文字和多轮对话，到智能体调用工具。当前选中智能体。">
  </picture>
</a>

打开[《AI 会接话，怎么还会做事？》](https://xpstudioai.bond/kb/01-basics)，点一下「对话产品」，再点「Agent 智能体」，看看这两步之间多了哪些能力。

延伸阅读 · [AI 辅助学习与数学教学的小例子](https://xpstudioai.bond/edu/)

---

<details>
<summary><strong>开发者指南 · 本地运行、源码入口与 API 联调</strong></summary>


在仓库根目录执行以下命令，打开终端显示的地址即可预览文章和交互组件。

```sh
npm ci
npm run docs:dev
```

用 `npm run docs:build` 生成静态文件，再用 `npm run docs:preview` 预览构建结果。静态预览不提供 `/api/*`，仅查看公开内容无需配置云服务。

| 从哪里读代码 | 用到了什么 |
| --- | --- |
| [文章](docs/kb/) · [智能体](docs/agent/) · [主题组件](docs/.vitepress/theme/components/) | VitePress、Vue 3、TypeScript 和 SVG |
| [工具与提示词数据](docs/data/) · [导航配置](docs/.vitepress/config.mts) | 结构化数据、站内搜索与目录 |
| [API 路由](worker/routes/) · [数据迁移](migrations/) | Cloudflare Workers Static Assets、D1、Turnstile 与 Resend |

需要测试账户和同步功能时，先构建网站，在独立的本地测试环境中执行以下命令。

```sh
npm run db:migrate:local
npm run cf:dev -- --local --ip 127.0.0.1 --infer-origin-from-routes=false
```

在 Wrangler 给出的本地地址下访问 `/api/health` 检查数据库连接，访问 `/api/auth/me` 查看当前会话。更改页面后重新构建静态文件。邮件与人机验证使用独立的测试配置，请勿提交本地凭据、数据库快照或会话信息。

</details>
