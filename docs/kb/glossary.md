# AI 高频名词速查词典（36 个核心词白话版） {#_72-ai-高频名词速查词典-36-个核心词白话版}

> 「这个 Agent 用 MCP 查了 RAG 知识库」，一句话挤了三个缩写。把它拆成谁做、怎么连、怎么找，读起来就容易了。

<script setup>
import GlossaryLookup from '../.vitepress/theme/components/GlossaryLookup.vue'
</script>

<GlossaryLookup />

## 让名词各认领一个动作

<ChatCompare
  bad-prompt="解释一下 Agent、MCP 和 RAG。"
  bad-result="它们分别是智能体、模型上下文协议和检索增强生成。"
  good-prompt="用查课表举例，说明谁在选动作、怎样接资料、怎样找到相关段落。"
  good-result="Agent 决定去查，MCP 可以连接资料服务，检索再把相关段落交给模型组织回答。"
/>

并非每个任务都要用齐三样。手动粘贴一段通知请模型改写时，你可能只需要一个清楚的 Prompt。

```text
用“查课程通知”的例子讲清【术语】，给一个需要它的场景、一个不需要它的场景，以及容易混淆的相邻概念。
```

## 基础与对话类（新手最常碰见）

| 名词 | 大白话解释 | 一句话记住它 |
| :--- | :--- | :--- |
| <span id="term-ai"></span>**AI（人工智能）** | 让机器模仿人类理解、推理、创作和决策的技术总称 | 电脑像人一样干脑力活 |
| <span id="term-aigc"></span>**AIGC（生成式 AI）** | 能主动写出文章、画出图片、做出音频和视频的 AI | 从“只会识别”变成“会创作” |
| <span id="term-llm"></span>**LLM（大语言模型）** | 读过海量文本、擅长理解和生成文字的核心大脑 | 博学多才的文字大脑 |
| <span id="term-prompt"></span>**Prompt（提示词）** | 你发给 AI 的需求说明、背景资料和约束条件 | 你下达给助手的任务书 |
| <span id="term-token"></span>**Token** | AI 处理文字的最小计价切片（1 个汉字约 1～2 个 Token） | AI 干活计费的“字数单位” |
| <span id="term-context"></span>**Context Window（上下文窗口）** | 单次对话里 AI 最多能同时看到并记住的内容容量 | 书桌上能同时摊开的纸张上限 |
| <span id="term-multimodal"></span>**多模态（Multimodal）** | 同时能看懂文字、图片、音频、视频和表格的能力 | 不只长了大脑，还长了眼睛耳朵 |
| <span id="term-reasoning"></span>**推理模型（Reasoning）** | 回答前会先在后台“打草稿想几步、验算再开口”的模型 | 先列草稿纸再答题的理科生 |
| <span id="term-open-source"></span>**Open Source（开源模型）** | 模型权重或代码公开、允许下载到本地或自己改的模型 | 配方公开，自己买锅就能炒 |
| <span id="term-local"></span>**本地部署（如 Ollama）** | 把模型装在自己电脑上运行，断网可用、隐私不出门 | 把厨师请进自家厨房 |

## 提问技巧与原理类

| 名词 | 大白话解释 | 一句话记住它 |
| :--- | :--- | :--- |
| <span id="term-hallucination"></span>**幻觉（Hallucination）** | AI 不知道答案时，按概率一本正经编出假话 | 怕冷场、顺嘴瞎编 |
| <span id="term-temperature"></span>**Temperature（温度）** | 控制 AI 回答有多“放飞”还是有多“严谨”的参数 | 0 偏严谨复述，1 偏脑洞创意 |
| <span id="term-system-prompt"></span>**System Prompt（系统提示）** | 预先定好的全局角色和总规矩，用户看不到但一直生效 | 贴在工位墙上的总准则 |
| <span id="term-zero-shot"></span>**Zero-shot（零样本）** | 不给任何例子，直接把需求丢给 AI 让它做 | 不给样板直接开干 |
| <span id="term-few-shot"></span>**Few-shot（少样本示例）** | 提问时顺手贴 1～3 个参考样本，让 AI 照着学 | “照着这个样板来写” |
| <span id="term-cot"></span>**CoT（思维链）** | 让 AI “一步一步思考并写出推理过程”的提示方法 | 要求写解题步骤，准确率更高 |
| <span id="term-rag"></span>**RAG（检索增强生成）** | 先从指定资料库里翻出原文，再让 AI 照着原文回答 | 开卷考试，先翻书再答题 |
| <span id="term-embedding"></span>**Embedding（向量嵌入）** | 把文字意思变成一串数字坐标，方便比较两句话像不像 | 给每段话贴上“语义坐标” |
| <span id="term-vector-db"></span>**Vector DB（向量数据库）** | 专门存上面那种数字坐标、用来按意思搜资料的数据库 | 装满语义坐标的图书馆书架 |
| <span id="term-fine-tuning"></span>**Fine-tuning（微调）** | 用大量标准样本对已有模型“再培训”，固定文风或格式 | 通才毕业生进厂岗前集训 |

## AI 编程与建站开发类

| 名词 | 大白话解释 | 一句话记住它 |
| :--- | :--- | :--- |
| <span id="term-vibe-coding"></span>**Vibe Coding（氛围编程）** | 用自然语言和 AI 对话来写代码、改报错、做网页的方式 | 用嘴提需求，AI 写代码 |
| <span id="term-frontend"></span>**前端（Frontend）** | 用户眼睛看得到、鼠标点得到的页面部分（HTML/CSS/JS） | 餐厅的菜单和门面装潢 |
| <span id="term-backend"></span>**后端（Backend）** | 负责算账、校验权限、调大模型和读写数据库的后台部分 | 餐厅后厨，顾客看不见但核心 |
| <span id="term-api"></span>**API / API Key** | 软件之间互相调用能力的接口，以及证明你身份付费的密钥 | 接通水电的管道 + 门禁钥匙 |
| <span id="term-git"></span>**Git / GitHub** | 记录代码每次修改历史的存档工具，以及云端代码托管平台 | 代码界的时间机器 + 云盘 |
| <span id="term-diff"></span>**Diff（代码差异）** | 编辑器里标红（删掉）和标绿（新增）的修改对比视图 | 一眼看清 AI 动了哪几行 |
| <span id="term-rules"></span>**AGENTS.md / Rules** | 放在项目根目录、每次开新对话自动让 AI 遵守的项目守则 | 写给 AI 助手的入职手册 |
| <span id="term-static"></span>**Static Site（静态网站）** | 不需要买后端服务器、直接生成网页文件就能公开访问的网站 | 把生成的 HTML、样式和图片交给托管平台 |

## Agent 与前沿生态类

| 名词 | 大白话解释 | 一句话记住它 |
| :--- | :--- | :--- |
| <span id="term-agent"></span>**Agent（智能体）** | 能自己定计划、分步执行、调用外部工具并验收结果的 AI | 从“动嘴出主意”变成“动手干完活” |
| <span id="term-multi-agent"></span>**Multi-Agent（多智能体）** | 让多个不同分工的 AI（调研/写作/审校）协同配合 | 一个 AI 小团队分工合作 |
| <span id="term-workflow"></span>**Workflow（工作流）** | 把多个固定步骤串成流水线，按顺序自动跑完出成品 | 搭好流水线，一键自动生产 |
| <span id="term-tools"></span>**Tool Use / Function Calling** | 大模型按约定格式主动调用计算器、搜索或脚本的能力 | 给大脑接上能干活的双手 |
| <span id="term-mcp"></span>**MCP（模型上下文协议）** | 让 AI 连接外部软件、文件、浏览器和数据库的统一接口协议 | AI 世界的通用 **USB-C 接口** |
| <span id="term-skills"></span>**Agent Skills** | 用结构化 `SKILL.md` 写好“遇到某任务先做什么后做什么”的技能包 | 智能体的“标准操作手册” |
| <span id="term-hooks"></span>**Hooks（钩子）** | 在 AI 准备执行某步操作前后自动触发检查或拦截的规则脚本 | 流水线上的自动安检门 |
| <span id="term-sandbox"></span>**Sandbox（沙盒）** | 把 AI 跑代码和装软件关在隔离空间里，防止误伤本机系统 | 关在玻璃房里做实验 |

---

**延伸阅读**：[从对话到行动](/kb/01-basics) ｜ [Token 与上下文窗口](/kb/ai-tokens-context) ｜ [MCP & Agent 专区](/agent/)

<details>
<summary>参考来源（核验日期：2026-12-25）</summary>

* 《TRAE AI 高校通识课》（基础概念与智能体术语体系参考）：https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d
* OpenAI / Anthropic 官方开发者概念文档：https://platform.openai.com/docs/concepts / https://docs.anthropic.com

</details>
