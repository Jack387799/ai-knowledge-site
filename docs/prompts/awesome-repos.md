# 全网开源 Prompt 与 Skills 宝库 {#_40-全网开源-prompt-与-skills-宝库}

**一句话解释：与其在网盘或营销号手里买真假难辨的“提示词大礼包”，不如直接收藏下面这些有明确作者、开源协议且持续维护的公开宝库。**

> 合规提醒：本页仅整理各开源仓库与创作者的**公开简介、许可证说明及原始链接**，不擅自搬运未授权原文或第三方图片；如需转载或二次商用，请先查看对应仓库的开源协议（如 `CC0 1.0`、`MIT`）。

---

## 一、全球大型开源提示词库（基础检索首选）

| 资源名称 | 特点与适合人群 | 开源协议 / 说明 | 官方入口 |
| :--- | :--- | :--- | :--- |
| **Prompts.chat** | 全球知名通用提示词社区，涵盖写作、编程、办公、学习 | **CC0 1.0（公共领域开放）**，最适合作为学习与合规参考底座 | [prompts.chat](https://prompts.chat/) / [GitHub](https://github.com/f/prompts.chat) |
| **Awesome ChatGPT Prompts 中文版** | 适合中文用户，按职业角色和常见任务分类 | 开源社区整理 | [GitHub](https://github.com/PlexPt/awesome-chatgpt-prompts-zh) |
| **LangGPT（结构化提示词）** | 教你用“角色/目标/流程/约束”模块化写提示词的方法论 | 开源项目（云中江树等） | [GitHub](https://github.com/langgptai/LangGPT) |
| **Fabric** | 把高频任务封装成可复用 Prompt 模块（Daniel Miessler） | 开源项目 | [GitHub](https://github.com/danielmiessler/Fabric) |
| **微软教育提示词库（Ethan Mollick）** | 沃顿商学院教授分享的 AI 导师、互动课堂与教学评估提示词，非常适合师生 | 微软教育公开仓库 | [GitHub](https://github.com/microsoft/prompts-for-edu) |

---

## 二、中文 AI 创作者代表性开源项目与专栏

### 1. 数字生命卡兹克 —— 深度思考与 Agent Skills
* **核心方向**：强调上下文边界、苏格拉底式连续追问、横纵分析法、四层去 AI 味写作，以及面向 Agent 的自动化技能包（`hv-analysis`、`khazix-writer`、`aihot` 等）。
* **开源协议**：`khazix-skills` 采用 MIT 许可证。
* **原始入口**：
  * [卡兹克 Skills 官方开源仓库](https://github.com/KKKKhazix/khazix-skills)
  * [12 个常用提示词微信公众号原文](https://mp.weixin.qq.com/s/NAdhdFrUq9-BKelqzqpwBQ)

### 2. 李继刚 —— 结构化思考与概念拆解
* **核心方向**：主打知识理解、概念类比、论文/书籍拆解、思维盲区发现（如《汉语新解》及 `ljg-learn`、`ljg-explain`、`ljg-paper`、`ljg-analogy` 等），非常契合大学生和自学人群。
* **原始入口**：
  * [李继刚原始提示词仓库](https://github.com/lijigang/prompts)
  * [李继刚 Skills 仓库](https://github.com/lijigang/ljg-skills)
  * [李继刚提示词写作资料](https://github.com/lijigang/write-prompt)

### 3. 向阳乔木 —— 学习、论文与多模态实战
* **核心方向**：公开了 31 个覆盖单词学习、论文解读、写作风格匹配、播客脚本与 Vibe Coding 需求文档的提示词，以及将多种资料接入 NotebookLM 的自动化 Skill。
* **原始入口**：
  * [乔木 31 个 Prompt 开源仓库](https://github.com/joeseesun/qiaomu-prompts)
  * [NotebookLM 自动化 Skill](https://github.com/joeseesun/qiaomu-anything-to-notebooklm)

### 4. 宝玉 —— 自媒体写作、配图与排版自动化
* **核心方向**：围绕内容创作的工程化 Skills（小红书图文、文章封面、插图、幻灯片视觉与 Markdown 转公众号排版等）。*注：部分 Skill 需配合本地环境或模型 API 运行。*
* **原始入口**：
  * [宝玉 Skills 官方开源仓库](https://github.com/JimLiu/baoyu-skills)

### 5. 歸藏 —— AI 生图、PPT 与视觉设计
* **核心方向**：收录了大量知识可视化（论文白板、3D 信息图、黑板报风格）、PPT 设计与视频生成案例，并提供在线可视化浏览页。
* **原始入口**：
  * [歸藏公开提示词网站](https://op7418.github.io/guizang-s-prompt/)
  * [歸藏提示词 GitHub 仓库](https://github.com/op7418/guizang-s-prompt)
  * [歸藏 PPT Skill](https://github.com/op7418/guizang-ppt-skill)

---

## 三、怎么正确利用这些宝库？（3 条建议）

1. **先学思路，再改写自己的版本**：看优秀 Prompt 时，重点看它是**怎么拆步骤、怎么设禁止条件**的，再结合自己的需求改写。
2. **区分“直接聊天用”和“需要本地环境跑”**：普通纯文本 Prompt 可直接贴进 DeepSeek/ChatGPT；而标记为 `Skill` 的项目通常需要配合 Claude Code、Codex 或 TRAE 等支持 Agent Skills 的工具运行。
3. **懒得翻仓库时，先用本站广场**：我们在 **[提示词广场](/prompts/square)** 已经把最常用的方法论转成了开箱即用的中文模板，点一下就能复制。
