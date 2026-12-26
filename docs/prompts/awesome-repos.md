# 开源教程、提示词与 Skills 索引 {#_40-全网开源-prompt-与-skills-宝库}

> 收藏了好几个仓库，打开还是不知道从哪一页开始？先选一个你手上正在做的任务。

## 从鱼皮的 AI 编程教程选一条线 {#yupi}

[鱼皮的 ai-guide](https://github.com/liyupi/ai-guide) 把编程入门、工具选择、项目实践和问题排查放在同一个目录里。想试试这一套学法，可以用本站的课堂工具做三次练习。

- **第一次打开编辑器**，先[跑通五秒计时器](/kb/02-quick-start#拿这份短代码当对照)，再看[对话窗口、编辑器与命令行的区别](/kb/03-coding-tools#同一道题-换三种做法)。能说清你改的是哪个文件，就可以往下走。
- **已经能生成网页**，从[十个项目](/kb/topics/projects#十个项目直达)挑一件自己会用的工具。做点名器时，先给两名学生起同一个名字，再让助手解释如何区分他们。
- **已经有项目要维护**，先[保存一个能跑的版本](/kb/skill-git-files#给能运行的版本存档)，再练习[定位第一次出错的操作](/kb/coding-context-debug#定位第一次出现差异的时刻)，最后看[页面与接口的部署分工](/kb/deploy-github-cloudflare)。

想按顺序完成点名器，可以直接走[本站的编程路线](/kb/roadmap#path-coding)。

## 从卡兹克的 Skills 找到对应练习 {#khazix}

读[数字生命卡兹克的 khazix-skills](https://github.com/KKKKhazix/khazix-skills) 时，可以先看一个技能接收什么材料，交付时又要核对什么。下列五道练习由本站设计，直接打开链接就能做，无需安装技能。

- **改稿 · khazix-writer**　翻出自己写过的三句话，找出常用的动词。把活动稿里的「反响热烈」换成[能从记录中找到的细节](/kb/content-creation#先给每句形容词找一件事)。
- **调研 · hv-analysis**　横向比较[两篇结论不同的论文](/edu/student-research#两篇文章意见相反-先横着比)，再沿时间线回查各自的样本和研究条件。写下哪一处差异会影响你的判断。
- **协作 · agent-cast**　让两名助手各自核对[一条工具说明](/agent/cases#来做一轮交叉审阅)，先保留各自依据，再对照分歧。两人都同意也要能找到出处。
- **任务拆解 · leader**　把「想做一个班级网站」改成[能检查的第一版需求](/kb/skill-prd-rules#把一句目标拆成三种约束)。先说清谁能看、能做什么、做到哪一步停。
- **项目复查 · neat-freak**　假设校历页面换了地址，依次对照[项目约定](/kb/skill-prd-rules#一份可直接放到项目根目录的-agents-md)、[页面链接与跳转结果](/kb/tool-claude-code#跳转了-为什么还算失败)，找出还在指向旧位置的说明。

以上两份仓库的公开目录核对于 2026 年 12 月 26 日。文中练习对应本站案例，外部项目的具体用法以各自仓库为准。使用他人资料前，请查看作者的授权说明。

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
* **先看哪一项**　[写作、调研、协作、任务拆解和文档复查](#khazix)各有一道可以先动手试的题。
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
