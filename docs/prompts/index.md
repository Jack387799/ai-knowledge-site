<script setup>
const promptCompare = {
  badPrompt: '我最近好迷茫，工作也没劲，想做副业又不知道干嘛，给我点建议。',
  badResult: '建议你先梳理自己的兴趣和特长，尝试自媒体、知识付费或电商……（泛泛而谈 8 条正确废话，看完更迷茫）',
  goodPrompt: '先不要给建议。请对我进行一次“苏格拉底式问诊”，帮我把“表层焦虑”和“真正卡住的问题”分开。\n规则：\n1. 每次只问我 1 个问题（最多问 5 轮）\n2. 优先区分“可验证事实”与“主观情绪”\n3. 等我确认核心问题后，再给 2 个可立刻开始的微小行动',
  goodResult: '好的，我们先把问题理清。第 1 个问题：\n你现在觉得“工作没劲”，主要是因为“每天重复没成长”、“收入和付出不成正比”，还是“讨厌当下的人际环境”？'
}
</script>

# 00 提示词入门心法（附大神高阶技巧）

**一句话解释：提示词（Prompt）不是玄学咒语，而是你给 AI 写的“清晰任务说明书”。真正拉开差距的不是辞藻华丽，而是“先追问理清问题 + 用标签隔离指令与资料”。**

> 很多实战派创作者（如卡兹克、Anthropic 官方文档）反复强调一个核心：**不要迷信“万能长咒语”，决定 AI 回答质量的关键是上下文边界、具体角色和结构化分隔。**

---

## 一、普通人立刻能用的 4 个核心积木

<FlowSteps :steps="[
  { step: '积木 1', title: '具象角色', desc: '具体专家视角胜过“资深专家”（如“挑剔的专栏主编”）。' },
  { step: '积木 2', title: '背景与目标', desc: '说清给谁看、用在哪、想解决什么真问题。' },
  { step: '积木 3', title: '分隔资料', desc: '用 XML 标签（如 <资料>）或三引号把指令和待处理文本隔开。' },
  { step: '积木 4', title: '约束与示例', desc: '写死禁用套话、字数上限，或贴 1 个你喜欢的样本。' }
]" />

---

## 二、3 个瞬间拉开差距的高阶心法

### 1. 先追问，后给解（苏格拉底式问诊）
当你自己都没想清楚需求时，千万别让 AI 第一轮就给答案。加上一句 **“先不要给建议，每次只问我 1 个问题，通过 4～6 轮帮我把真实边界逼问出来”**，效果会脱胎换骨：

<ChatCompare
  :bad-prompt="promptCompare.badPrompt"
  :bad-result="promptCompare.badResult"
  :good-prompt="promptCompare.goodPrompt"
  :good-result="promptCompare.goodResult"
/>

### 2. 用 XML 标签隔离“指令”和“资料”（Anthropic 官方推荐）
当你喂给 AI 一大段待改写的文章或 PDF 时，AI 有时会把原文里的某句话误当成指令。用 `<instructions>` 和 `<source>` 包起来，准确率大幅提升：

```text
<instructions>
只总结下面资料里的 3 条核心结论，不要引入外部猜测。
</instructions>

<source>
【这里粘贴你的长文章或参考资料】
</source>
```

### 3. 给具体的“禁忌清单”，而不是只说“写好一点”
与其写“请写得生动自然”，不如直接写死：**“禁止出现‘在当今时代’‘总而言之’‘赋能’‘闭环’等套话；禁止使用‘首先、其次、最后’排比。”**

### 4. 第一轮没答好怎么改？（少即是多调试法）
新手写 Prompt 容易越写越长，结果堆了一堆矛盾指令。其实遇到不满意的结果，**不要推倒重写 500 字咒语，而是每次只补最缺的那 1 个条件**：

<AiConceptsLab mode="prompt-debug" />

---

## 三、按左侧分类直接找模板

* **[05 AI 提示词广场（交互筛选）](/prompts/square)** —— 100 条精选可填空模板，支持分类筛选、本机收藏与一键复制
* **[10 写作与去 AI 味模板](/prompts/writing)** —— 含 4 层去 AI 味洗稿、口语化改写、爆款标题与挑剔审校者
* **[20 办公、Excel 与 PPT 模板](/prompts/office)** —— 会议纪要转待办、大白话求公式、汇报大纲、周报整理
* **[30 学习、精读与调研模板](/prompts/learning)** —— 含苏格拉底追问、横纵深度研究法、零黑话故事拆解、防胡编精读
* **[40 图像、视频与建站模板](/prompts/creative)** —— 5 要素画面公式、60 秒口播脚本、做单页小工具
* **[50 全网开源 Prompt 与 Skills 宝库](/prompts/awesome-repos)** —— 卡兹克、李继刚、乔木、宝玉、歸藏与 Prompts.chat 等开源导航

---

## 参考资料

- Anthropic 官方 Prompt Engineering 指南（XML 标签与结构化输出）｜https://docs.anthropic.com
- OpenAI 官方 Prompt Engineering 指南｜https://platform.openai.com/docs/guides/prompt-engineering
- 数字生命卡兹克公开分享的 Prompt 写作与 Skills 方法论｜公开分享梳理
- 《TRAE AI 高校通识课》（模块 C1：Prompt 工程基础与迭代调试参考）｜https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d ｜核验日期：2026-12-25
