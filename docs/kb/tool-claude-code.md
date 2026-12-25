# Claude Code 独立使用教程（终端自主 Agent）

## 1. 工具介绍与学完能做什么

**Claude Code** 是 Anthropic 官方推出的终端/IDE 自主编程智能体，擅长深度理解整个代码仓库、跨多文件规划重构、自动跑测试并修复报错。

* **学完能做什么**：学会安装与授权 Claude Code、配置 `CLAUDE.md` 项目规则、掌握安全审批与日常开发工作流。
* **适合人群**：不怕使用基础命令行、希望 AI 在中大型项目里充当主力开发助手的用户。

## 2. 官方下载入口

* **官方产品与文档**：[`https://www.anthropic.com`](https://www.anthropic.com) / [`https://docs.anthropic.com`](https://docs.anthropic.com)

## 3. 安装与登录

1. 确认电脑已安装 **Node.js**（`node -v` 可正常输出版本号）。
2. 在终端运行官方全局安装命令：

```bash
npm install -g @anthropic-ai/claude-code
```

3. 进入你的项目文件夹，运行 `claude`，按提示打开浏览器登录你的 **Claude Pro / Max**（或 Console API）账号完成授权。

> *提示：在终端进入项目文件夹后输入 `claude` 并按提示通过浏览器登录即可开始协作。*

## 4. 界面及主要功能介绍

Claude Code 运行在终端（或 VS Code / Cursor 集成面板）中，核心特性包括：
* **全仓库感知**：自动按需检索项目结构与文件内容，不用手动一个个复制粘贴。
* **透明执行与审批**：每次要改文件或运行终端命令前，会列出具体变更并询问你的意见。
* **斜杠命令（Slash Commands）**：如 `/init`（自动生成项目说明）、`/compact`（压缩长对话节省上下文）、`/clear`（清空当前上下文开启新任务）。
* **支持 MCP 与 Skills**：可直接挂载外部 MCP 服务与自定义 `SKILL.md` 技能包。

## 5. 模型和工作模式选择

* **默认主力模型**：由 Claude 系列面向代码与推理优化的旗舰模型驱动。
* **规划先行（Plan Mode）**：在复杂任务开始前，可先切换规划模式（或明确要求先出计划），对齐修改清单后再让它动手。

## 6. 项目创建及文件管理

1. 在项目根目录运行 `/init`（或手动创建 `CLAUDE.md`），写明项目目录结构、构建命令（如 `npm run docs:build`）以及编码规范。
2. 每次开始独立新任务前，记得用 `/clear` 清理上一件无关任务的上下文，既省额度又防干扰。

## 7. 如何正确向 AI 提出需求

* **给清楚验收标准**：例如“请帮我新增一个 FAQ 页面，并在 `config.mts` 接入侧边栏，完成后运行 `npm run docs:build` 确保无报错”。
* **善于用 `CLAUDE.md`**：把反复提醒过的要求（如“使用简体中文”“不要修改无关文件”）写进 `CLAUDE.md`，一劳永逸。

## 8. 如何运行与测试项目

Claude Code 可以在获得你允许后直接替你跑 `npm run docs:build`、`pytest` 等命令，并自动读取报错日志继续修复，直到全部通过。

## 9. 完整入门案例：用 Claude Code 给网站批量检查死链并修复

1. 在你的静态网站根目录打开终端，运行 `claude`。
2. 输入指令：

```text
请先检查 docs/ 目录下所有 Markdown 文件里的站内链接（/kb/、/prompts/ 等格式），
列出所有指向不存在页面的死链清单，先不要修改文件，等我确认后再修。
```

3. 核对它列出的清单后，回复：`确认修复，修完后运行 npm run docs:build 验证通过。`

## 10. 常见问题及解决方法

| 常见问题 | 解决方法 |
| :--- | :--- |
| **Free 免费账号无法使用** | Claude Code 不含在免费版中，需升级 Pro（$20/月）或使用 API 计费 |
| **聊太久提示上下文快满或变慢** | 输入 `/compact` 压缩历史对话，或新任务直接输入 `/clear` |
| **担心误执行危险终端命令** | 保持默认审批询问，不要对不熟悉的指令选择“永远允许”，也可配合 Hook 拦截高危命令 |

## 11. 免费与付费版本的区别

* **Free（$0）**：仅限网页/App 对话，**不包含** Claude Code。
* **Pro（$20/月，年付约 $17/月）**：解锁终端、IDE 与网页端 Claude Code 完整使用权，受 5 小时滚动窗口及周额度限制。
* **Max / Ultra（$100–$200/月）**：分别提供 Pro 约 5 倍至 10 倍用量空间，适合高强度日常编码。*（最新价格与额度请以 `anthropic.com/pricing` 官网为准。）*

## 12. 下一步学习与官方参考资料

* **下一步**：[44 进阶实战：四层验证、多 Agent 契约与 MCP/Skills](/kb/coding-advanced) ｜ [MCP & Agent 专区](/agent/)
* **参考来源**：
  * Anthropic 官方定价与 Claude Code 文档｜https://www.anthropic.com/pricing / https://docs.anthropic.com ｜核验日期：2026-12-25
