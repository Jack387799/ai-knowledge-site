# 41 AI 编程基础与主流工具横向对比

**一句话解释：AI 编程不再是“先背半年语法再写第一行代码”，而是你负责“想清楚要做什么并验收（PM + QA）”，AI 负责“搭架构、写代码、修报错（工程师）”。**

> 本专题共 6 篇，带你按 **“选型对比 → 安装配置 → Vibe Coding 实战 → 进阶工程化 → 部署上线 → 项目实战与排错”** 的顺序，从零把网站和小工具真正做出来。

---

## 一、AI 编程工具的 3 种常见形态

新手挑工具前，先分清它们长什么样、适合谁：

<FlowSteps :steps="[
  { step: '形态 1', title: 'AI 代码编辑器（IDE）', desc: '代表：TRAE、Cursor。像带了 AI 副驾驶的记事本，左边看文件、右边对话改代码，新手最直观。' },
  { step: '形态 2', title: '智能体自主模式（SOLO / Agent）', desc: '代表：TRAE SOLO、云端任务模式。给一句完整需求，AI 自己拆步骤、建文件、跑预览。' },
  { step: '形态 3', title: '终端命令行 Agent（CLI）', desc: '代表：Claude Code、Codex CLI。没有花哨界面，直接在黑框命令行里自主改大项目、跑测试。' }
]" />

---

## 二、4 款主流 AI 编程工具横向对比

| 工具 | 所属团队 | 形态与核心模式 | 国内直连 | 免费与付费参考（以各自官网最新页面为准） | 最适合谁 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TRAE** | 字节跳动 | 融合 IDE 模式 + SOLO / Agent 模式（支持桌面/Web/移动） | ✅ 国内版直连（`trae.cn`） | 有免费额度；Lite / Pro 等订阅档（国际版约 $3～$20+/月起） | 希望中文界面、国内直连、零基础快速做原型的新手 |
| **Cursor** | Cursor | AI 原生代码编辑器（VS Code 内核，Tab 补全 + Agent） | ❌ 需网络工具 | Free 版有基础体验额度；Pro 版约 $20/月，Ultra 约 $200/月 | 想系统做网页、全栈项目且习惯可视化编辑器的大多数人 |
| **Claude Code** | Anthropic | 终端命令行 + IDE 集成的自主编程 Agent | ❌ 需网络工具 | 不含在免费版内；需 Claude Pro（约 $20/月）或 Max 等订阅 | 会用基础命令行、需要处理复杂工程与长代码库的用户 |
| **OpenAI Codex** | OpenAI | 嵌入 ChatGPT 的编程 Agent（Web / CLI / IDE） | ❌ 需网络工具 | Free/Go 仅轻量试用；Plus（约 $20/月）起可用完整 CLI 与云端任务 | 已有 ChatGPT Plus 会员、希望顺便做代码审查与云端任务的用户 |

::: warning 关于价格与版本的提醒
各大工具的套餐名称、免费次数和地区优惠经常调整（例如国内版与国际版权益不同），付费前请务必去各自官网定价页核对。**零基础第一周建议先用免费版跑通 1 个小作品，再决定是否订阅。**
:::

---

## 三、3 秒选出最适合你的起步工具

1. **完全零基础、想国内直接用中文上手** → 优先选 **TRAE（国内版 `trae.cn`）**。
2. **有顺畅网络环境、想做更完整的独立网页/全栈应用** → 选 **Cursor**。
3. **平时已经开着 Claude Pro 或 ChatGPT Plus 会员、不怕黑框命令行** → 直接用自带的 **Claude Code** 或 **Codex**。
4. **只想做类似本站的知识库 / 文档站** → 甚至不用重度开发，用 VitePress 写 Markdown 配合任一 AI 调配置就能上线。

---

## 四、本专题阅读路线（6 篇联动）

* **下一篇**：[42 工具安装、配置与入门教程](/kb/coding-setup)
* **实战方法**：[43 Vibe Coding 实战方法与 Prompt 技巧](/kb/coding-vibe-workflow)
* **进阶工程**：[44 进阶实战：四层验证、多 Agent 契约与 MCP/Skills](/kb/coding-advanced)
* **上线指南**：[45 网站开发与公网部署实战](/kb/coding-deploy)
* **完整案例**：[46 典型项目实战与常见问题排查](/kb/coding-projects-faq)
* **工具直达**：[AI 工具导航（编程与建站分类）](/tools/)

---

## 参考资料

- 《TRAE AI 高校通识课》（模块 B 工具操作与开发流参考）｜作者：未署名个人作者（ByteDance 飞书云文档）｜原文链接：https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d
- TRAE 官方文档与定价说明｜https://www.trae.cn / https://www.trae.ai
- Cursor 官方定价说明｜https://www.cursor.com/pricing
- Anthropic Claude Code / OpenAI Codex 官方说明｜https://www.anthropic.com/pricing / https://openai.com/codex
