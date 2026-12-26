<script setup>
const workflowCompare = {
  badPrompt: '帮我把会议讨论写成待办。',
  badResult: '周一由小李提交最终方案。',
  goodPrompt: '原文只有“下周讨论方案，人选待定”。按事项、负责人、截止日列出，只填有原文支持的字段。',
  goodResult: '事项是讨论方案。负责人待确认，截止日未给出。下周是讨论时间。'
}
</script>

# 请 AI 写待办，先决定哪些空不能填

> 会议纪要里写着「下周找人跟进」。整理出来的任务却变成「小李周一交付」。读起来利落了，负责人和期限都是猜的。

从一条课程通知开始练手。选中「约束」，再关掉它，观察两份任务说明里哪一份明确允许答案留空。

<AiConceptsLab mode="prompt-builder" />

## 先把谁做决定写清楚

你来定哪些内容能发出去、缺了什么必须追问。整理句子、拆分字段、比对两个版本，可以先让助手做。

把刚拼好的提示词后面加上练习材料「周三讨论初稿，下次再定交稿人」。先自己写答案，再比较输出。周三是讨论时间，没人承诺在那天提交。

| 字段 | 允许写入 | 应当退回 |
| --- | --- | --- |
| 事项 | 讨论初稿 | 提交终稿 |
| 日期 | 周三，具体日期待定 | 擅自换成本周三 |
| 责任人 | 待确认 | 默认由发言人负责 |

## 什么时候该把手收回来？

<AiConceptsLab mode="control" />

---

## 同一件工作，能委托到哪一步？

并不是所有任务都需要复杂的智能体工作流。你可以按任务复杂度，在四个层级之间自由切换：

<AiConceptsLab mode="levels" />

---

## 从一条待办扩到一份方案

<FlowSteps :steps="[
  { step: '第 1 步', title: '说清 4 要素', desc: '角色、背景与目标、参考示例、约束条件（字数/禁用套话）。' },
  { step: '第 2 步', title: '先拆再动手', desc: '复杂任务先出大纲或方案清单，确认骨架后再逐段展开。' },
  { step: '第 3 步', title: '四层把关', desc: '事前定规矩、事中看方向、客观工具验数据、终稿删套话。' },
  { step: '第 4 步', title: '交叉挑刺', desc: '新开对话让 AI 扮演挑剔审校者专门找逻辑漏洞。' },
  { step: '第 5 步', title: '沉淀复用', desc: '把好用的指令存进提示词模板库，下次直接替换参数。' }
]" />

### 实战对比：先确认骨架，再展开细节

<ChatCompare
  :bad-prompt="workflowCompare.badPrompt"
  :bad-result="workflowCompare.badResult"
  :good-prompt="workflowCompare.goodPrompt"
  :good-result="workflowCompare.goodResult"
/>

### 重要方案的“挑刺审校”模板

```text
下面是我准备发给团队的方案草稿。请你扮演一位挑剔但严谨的业务负责人，
只做挑刺工作，不要客套夸奖：
1. 指出逻辑跳跃或前提不成立的地方
2. 指出读者最可能产生疑问的 3 个细节
3. 给出具体的修改建议

草稿如下：
【粘贴草稿】
```

---

## 交付前的最后一次追问

试着把三句话里的动词圈出来。「考虑」「讨论」「决定」表示不同程度的承诺。把纪要改成待办，最容易丢掉的就是这点差别。

再把任务交回当事人。只要对方还没确认，草稿保留「待确认」，不要自动发通知。

## 接着练

- 原理与演进：[01 从对话到智能体：AI 是如何进化到今天的？](/kb/01-basics)
- 能力与幻觉：[AI 的能力边界：为什么它能做高数题，却会胡说？](/kb/ai-boundaries)
- 模板直达：[AI 提示词广场（100 条可填空模板）](/prompts/square)

::: details 参考资料

- Kahneman, D. (2011). *Thinking, Fast and Slow*. Farrar, Straus and Giroux｜核验日期：2026-12-25
- Mollick, E. (2024). *Co-Intelligence: Living and Working with AI*（Centaur & Cyborg 协作模式）｜核验日期：2026-12-25
- 《TRAE AI 高校通识课》（模块 A3：协作哲学方法论参考）｜https://bytedance.larkoffice.com/wiki/Io1Ewq0l0iLsMckBOhBcZPaVn3d ｜核验日期：2026-12-25
:::
