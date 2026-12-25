# Claude Code 独立使用教程（终端自主 Agent 保姆级指南）

> 当你的项目已经不止一个 HTML 文件，而是有几十个页面、配置文件和构建命令时，Claude Code 这种“能看懂整个仓库、自己跑测试修报错”的终端智能体就派上大用场了。

**Claude Code** 是 Anthropic 官方推出的终端与 IDE 自主编程智能体。

和普通聊天窗口最大的区别在于：**你不用一个个文件复制粘贴给它**——它自己会翻看目录结构、读相关代码、列修改方案、在你点头后批量改动多个文件，还能顺手帮你跑 `npm run docs:build` 验证过没过。

## 第一步：使用前提与 3 步安装

先确认两件事：
* **账号要求**：Claude Code **不包含在免费版中**，需要 **Claude Pro / Max** 订阅，或 Anthropic Console API 额度；
* **环境要求**：电脑已安装 **Node.js**（`node -v` 正常输出），且终端具备海外网络连通性。

安装和启动只需 3 条动作：

```bash
# 1. 全局安装官方 CLI
npm install -g @anthropic-ai/claude-code

# 2. 进入你的项目目录并启动
cd your-project-folder
claude
```

首次运行按回车会打开浏览器，登录你的 **Claude Pro / Max** 账号完成授权，回到终端就能直接用中文对话了。

## 第二步：背熟这 5 个斜杠命令，省额度又顺手

在 Claude Code 输入框里敲 `/` 就能触发快捷命令，最常用的只有这 5 个：

<FlowSteps :steps="[
  { step: '/init', title: '新项目体检建档', desc: '第一次进项目必跑，自动扫描仓库生成 CLAUDE.md 说明文件。' },
  { step: '/clear', title: '清空重开新任务', desc: '做完一件事准备做下一件无关任务时必敲，省额度还不串台。' },
  { step: '/compact', title: '压缩长对话摘要', desc: '大任务还没做完、但上下文快满时用来瘦身续命。' },
  { step: 'Shift + Tab', title: '切换 Plan 规划模式', desc: '大改动前先切到规划模式，只出方案不动手，确认后再放行。' },
  { step: '/mcp', title: '检查外部工具连接', desc: '查看已经挂载的 MCP 服务是否连接正常。' }
]" />

## 第三步：写好 `CLAUDE.md`，让它每次启动就懂规矩

根目录的 `CLAUDE.md` 就像项目的“团队守则”。把构建命令和常见禁忌写进去，不用每次口头重复：

```markdown
# CLAUDE.md
## 构建与验收命令
- 站点构建：`npm run docs:build`
- 本地预览：`npm run docs:preview`

## 协作规范
- 正文统一用简体中文，保留现有有效链接和注释。
- 修改 Markdown 时注意 CommonMark 语法，避免中文引号紧挨着粗体符号导致解析失败。
- 未经明确允许，不要主动执行 `git push`。
```

如果需要连接浏览器验收或外部文档库，用 `claude mcp add ...` 即可接入 MCP 服务；重复流程也能放进 `SKILL.md`（见 [Skills 专题](/agent/skills)）。

## 第四步：动手实战——批量查全站死链并自动修完验证

1. 在你的静态网站根目录打开终端，输入 `claude` 启动。
2. 先下达“只读检查”指令（不让它直接改文件）：

```text
请检查 docs/ 目录下所有 Markdown 文件里的站内链接（例如 /kb/、/prompts/ 开头），
列出所有指向不存在页面的死链清单和所在行号。先不要修改任何文件，等我确认后再修。
```

3. 核对它列出的清单没有误伤后，再放行并要求顺手跑构建验收：

```text
确认按清单修复这几处死链；修完后自己跑一遍 npm run docs:build 确认构建通过，最后告诉我改了哪几个文件。
```

## 翻车了怎么办？排查对照表

| 遇到什么情况 | 怎么解决 |
| :--- | :--- |
| **登录成功却提示无权限 / 需升级** | Claude Free 免费账号不含 Claude Code，需升级 **Pro（$20/月）** 或接入 Console API |
| **聊久了变慢、额度掉得快** | 同一个任务中途用 `/compact` 压缩，换新任务果断用 `/clear` 清空 |
| **担心误删文件或执行高危命令** | 保持默认审批询问，不要对 `rm` / 覆盖类命令点“永远允许”，并配合 Git 保护 |
| **套餐怎么选？** | **Pro（$20/月，年付约 $17/月）** 适合日常个人开发；重度连续编码可看 **Max（$100–$200/月）**（以官网为准） |

---

**延伸阅读**：[46 AI 编程上下文管理与死循环急救指南](/kb/coding-context-debug) ｜ [MCP & Agent 专区](/agent/)

<details>
<summary>参考来源（核验日期：2026-12-25）</summary>

* Anthropic 官方定价与 Claude Code 文档：https://www.anthropic.com/pricing / https://docs.anthropic.com

</details>
