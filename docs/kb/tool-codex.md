# OpenAI Codex 独立使用教程（Web / CLI / IDE 保姆级指南）

> 已经订阅了 ChatGPT Plus？那你手里其实已经免费附带了 OpenAI 官方的编程智能体 Codex——既能在电脑终端直接改本地文件，也能在云端关了电脑后台替你写代码。

很多朋友买了 ChatGPT Plus，平时只用它网页聊天，完全不知道订阅里直接包含了 **OpenAI Codex**（不用额外花钱买软件）。

它有三种形态，各自干最拿手的活：

<FlowSteps :steps="[
  { step: 'Codex CLI', title: '本地终端助手', desc: '直接装在你电脑命令行里，读写本地文件、跑构建命令、当场修报错。' },
  { step: 'Codex Web', title: '云端后台沙盒', desc: '在 chatgpt.com 绑定 GitHub 仓库后，派几个任务就能关电脑，它在云端跑完提 PR。' },
  { step: 'IDE & 审查', title: '编辑器 + 自动挑错', desc: '支持编辑器内协作，还能自动帮你审查 GitHub Pull Request 里的 Bug。' }
]" />

## 第一步：安装与授权登录（以本地 CLI 为例）

准备条件只需要两样：电脑装好了 **Node.js**（终端输入 `node -v` 能出版本号）和 **Git**。

1. 打开系统终端（Mac 用「终端」，Windows 推荐 PowerShell 或 WSL），安装官方包（以官网最新包名为准）：

```bash
npm install -g @openai/codex
```

2. `cd` 进入你的英文项目文件夹（建议先运行过 `git init` 留好存档点），输入启动命令：

```bash
codex
```

3. 终端会给出一个授权链接，用浏览器打开并登录你的 **ChatGPT 账号**，授权成功就能直接开聊——走订阅额度时不需要自己去折腾 API Key。

::: warning 国内终端连不上怎么办？
浏览器挂了代理，不代表命令行终端也会自动走代理。如果 `codex` 启动后卡住或报超时，在代理软件里打开 **TUN 虚拟网卡模式**，再重启终端重试即可。
:::

## 第二步：选好权限开关，放心让它干活

在本地用 `codex`，最关心的问题肯定是“它会不会瞎删我文件？”——通过 **Approval Mode（审批模式）** 就能管住它：

* **只读建议**：只帮你分析代码和出方案，不碰硬盘文件（适合刚接手陌生项目时）；
* **修改需确认（新手推荐）**：每次要改文件或跑命令前，先问你同不同意；
* **工作区内自动执行**：放手让它在当前项目目录里改代码、跑测试、修报错，只拦截高危系统操作。

## 第三步：写一份 `AGENTS.md`，给 Codex 发“入职手册”

在项目根目录新建一个叫 `AGENTS.md` 的文件。Codex 每次启动都会主动先读一遍它，知道你的规矩和验收集：

```markdown
# AGENTS.md
## 项目简介
这是一个基于 VitePress 的静态知识库网站，文章都在 docs/ 目录下。

## 每次改完必须跑的检查
- 运行 `npm run docs:build`，确保没有死链和构建报错。

## 禁止事项
- 所有文案使用简体中文，参考来源必须真实且注明核验日期。
- 未经我同意，不要修改 package.json 依赖，也不要擅自执行 git push。
```

需要连接外部文档或浏览器验证工具时，可在 `~/.codex/config.toml` 中配置 MCP Server（详见 [MCP 专题](/agent/mcp)）。

## 第四步：动手实战——用 Codex CLI 给网页加上“深浅色切换”

1. 在放着 `index.html` 的目录里先用 Git 存个干净节点，再启动 `codex`。
2. 像给工程师派明确工单一样提问（先读后改）：

```text
请先阅读当前目录下的 index.html，先不要修改文件。
目标：在页面右上角加一个“深色 / 浅色模式切换”按钮，并用 localStorage 记住用户选择。
请先列出要改哪几段 CSS 和 JS，等我确认后再动手。
```

3. 确认方案没问题后，回复：`同意，请直接修改 index.html，改完提醒我测试哪几个动作。`
4. 改完后在终端另开一个窗口敲 `git diff`，一眼就能看清它到底动了哪几行代码，再去浏览器实际点击测试。

## 翻车了怎么办？排查对照表

| 遇到什么情况 | 怎么解决 |
| :--- | :--- |
| **终端提示 `codex: command not found`** | 重启一下终端；或检查 Node.js 全局安装目录是否在系统 `PATH` 里 |
| **提示额度到了（5 小时滚动窗口/周上限）** | Plus 套餐有滚动额度限制，别让它一次性扫描 `node_modules` 等无关大目录 |
| **它改偏了，想全部退回原样** | 在本地有 Git 存档的前提下，敲 `git checkout -- .` 一秒恢复干净状态 |
| **免费版和付费版怎么选？** | **Plus（$20/月）** 是个人主力门槛；重度连续开发可看 **Pro（$100–$200+/月）**（以 `openai.com/codex` 官网为准） |

---

**延伸阅读**：[Claude Code 独立使用教程](/kb/tool-claude-code) ｜ [48 AI 编程安全与成本控制清单](/kb/coding-safety-cost)

<details>
<summary>参考来源（核验日期：2026-12-25）</summary>

* OpenAI Codex 官方产品页：https://openai.com/codex
* ChatGPT 官方定价说明：https://openai.com/chatgpt/pricing

</details>
