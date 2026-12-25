---
aside: false
pageClass: xp-wide-page
title: 05 AI 提示词广场
---

<script setup>
import { promptsData } from '../data/prompts'
</script>

# 05 AI 提示词广场（{{ promptsData.length }} 条精选模板）

这里收录了 **{{ promptsData.length }} 条** 经过筛选与结构化整理的实用提示词，涵盖 **深度思考、学习与教育、论文与研究、写作与自媒体、办公效率、AI 图片/视频生成、AI 编程、创业与产品设计、Agent 与工作流** 10 大分类。

* **清晰授权标识**：每条均明确标出“原创”“公开方法论原创重构”或“开源改写”，以及适用人群、适用模型、参数填写方式与使用示例。
* **本地收藏**：点击卡片右上角 **`☆`** 即可收藏到你的浏览器本地，方便下次直接筛选取用。

<PromptSquare :items="promptsData" />

> 欢迎继续前往 **[50 全网开源 Prompt 与 Skills 宝库](/prompts/awesome-repos)** 查看卡兹克、李继刚、宝玉、歸藏、向阳乔木、Prompts.chat 等创作者的原始开源仓库。
