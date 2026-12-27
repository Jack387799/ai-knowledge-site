# XP Studio AI 知识库编排说明

[知识库总览](docs/kb/index.md) 和侧栏共用[目录数据](docs/data/knowledge.ts)，整体分为 5 大核心学习方向与独立资料区，共 **17** 个主题导读。站内 [六条学习路线](docs/kb/roadmap.md) 提供了另一条按目标串读的路径，且同一篇文章跨专题/路线始终共享唯一学习进度。

## 一、全站内容版图与入口对齐

| 学习方向 | 下属专题导读 | 覆盖核心动作与保留的公开模块 |
| --- | --- | --- |
| **AI 基础与认知** | [零基础入门](docs/kb/topics/basics.md) · [核心概念百科](docs/kb/topics/concepts.md) · [选型与检索](docs/kb/topics/models.md) | 从“区分回答与真实行动”起步，核实上下文容量、模型边界与多源交叉验真 |
| **多模态与高效办公** | [提示词](docs/kb/topics/prompts.md) · [办公与数据分析](docs/kb/topics/office.md) · [图像、视频与写作](docs/kb/topics/creation.md) | 从拆解提示词模板、算清加权均分表格，到去 AI 味文稿打磨与创作提示词搭配 |
| **AI 编程与建站** | [网页基础](docs/kb/topics/coding.md) · [编程工具](docs/kb/topics/editors.md) · [需求与成本](docs/kb/topics/product.md) · [项目实战](docs/kb/topics/projects.md) · [部署与运维](docs/kb/topics/deployment.md) | 用浏览器定位故障、拆迷你 PRD 与 Git 存档、对齐 Pages/Workers 部署，外加 10 个单页可测练习源码包 |
| **Agent 与自动化** | [智能体](docs/kb/topics/agents.md) · [MCP、Skills 与 Hooks](docs/kb/topics/automation.md) | 验证文件只读边界、`stdio` 实测协议、SKILL 触发反例测试、Hook 队列去抖与三视角复核 |
| **AI + 教育与数学** | [大学生自学与论文精读](docs/kb/topics/study.md) · [教师备课与数学实验](docs/kb/topics/education.md) | 零剧透纠偏追问、论文 PDF 表格定位、三次揭晓备课教案、互动数学实验室与学习计划工作台 |
| **资料与答疑** | [学习资源](docs/kb/topics/resources.md) · [新手答疑与排错](docs/kb/topics/faq.md) | 开源教程/仓库索引、高频场景模板、20 问避坑指南，外加独立保留的关于本站与隐私合规页面 |

- **公开网址与核心功能 100% 保留**：原有内容页面、交互实验组件（`<MathInteractive />`、`<StudyPlanManager />`、`<AiConceptsLab />`、`<ChatCompare />`、`<FlowSteps />` 等）、`/practice/*` 单文件练习与下载、`/images/field/*` 实操截图、以及用户账户/个人中心/收藏/后台与数据库架构均保持兼容完整。
- **文风与可读性重塑**：已完成全部 5 个批次正文内容的口语化深度重写，统一对齐“有工程经验与教学实践的朋友面对面陪跑”口吻，严禁无实据数据猜测、虚构个人购买经历或僵硬模板套话；保留全部历史书签与小节 `{#...}` 锚点。
- [精选项目](docs/kb/topics/projects.md) 保留 10 个可跑通实战项目与单文件下载，另将早期《逻辑漏洞局》同屏推理状态机练手案例收入专题折叠存档与原地址；[开源资料索引](docs/prompts/awesome-repos.md) 保留原有创作者列表并标注公开仓参考范围。
- 合规与平台说明页（`docs/resources/privacy.md`、`docs/resources/about.md`）、工具导航与提示词广场数据（`docs/tools/index.md`、`docs/prompts/square.md`）及账户/后台功能路由（`docs/account/*`、`docs/admin/*`）保持独立运行不受干扰。

## 二、读者选路与专题维护原则

- **按专题读 vs 按路线读**：从专题进入时沿着 `<TopicReading />` 前后衔接并回导读；从首页或 [六条路线](docs/kb/roadmap.md) 带 `?learn=` 参数进入时自动切换为路线下一篇；六条学习路线保留原始成员页面与自测题，未登录存本地、登录后同步云端。
- **新增文章与修订规范**：
  1. 新增条目先检查 [目录数据](docs/data/knowledge.ts) 与 [学习路线配置](docs/.vitepress/theme/lib/learningPaths.ts)，确认不破坏原有 URL 与进度键值；
  2. 修改小节标题时保留原有被站内引用的 `{#...}` 锚点 ID，避免产生断链；
  3. 中文混排注意标点贴近加粗语法时的 CommonMark 解析边界（括号/引号放在 `**` 外侧或保留空格），公式采用 Unicode 与行内代码清晰排版（站点未开启 LaTeX `$` 解析器）；
  4. 每次改完务必运行 `npm run docs:build`、站内全量锚点/资源扫描及 `1440×900` / `390×844` 本地 Worker 环境实测，不把纯构建通过等同于线上可用。

## 三、待后续继续完善的选题储备

以下题目仍留在维护备忘池，未列入已上线完成清单，后续如扩充专栏可按需领走实写：

- 按产品独立维护并实时跟进版本的中文工具细则指南（需附带真实最新核对日期与截图）
- 线性代数、常微分与概率论专题对应的可打印分层学生单与教案包扩展
- 更多跨章节综合实战的完整端到端项目复盘与录屏图解
