---
aside: true
---

# 工具导航

按使用场景精选好用的 AI 工具。每张卡片只保留核心信息：**工具名 + 一句话用途 + 费用类型 + 官网直达**。

## 对话与综合助手

<ToolCardGrid :items="[
  { name: 'ChatGPT', desc: '综合能力最均衡的通用 AI 助手，适合写作、问答、头脑风暴与多模态交互。', url: 'https://chatgpt.com', price: '免费+付费' },
  { name: 'Claude', desc: '长文本理解、写作质感与代码能力非常出色，适合深度办公与开发。', url: 'https://claude.ai', price: '免费+付费' },
  { name: 'Gemini', desc: 'Google 推出的多模态大模型，与搜索及 Google 生态深度打通。', url: 'https://gemini.google.com', price: '免费+付费' },
  { name: 'DeepSeek', desc: '国内访问方便、性价比极高的通用与推理大模型，中文表达自然。', url: 'https://chat.deepseek.com', price: '免费' }
]" />

## 写作与办公效率

<ToolCardGrid :items="[
  { name: 'NotebookLM', desc: '上传 PDF/网页/文档后做总结、问答与播客，幻觉率极低的学习神器。', url: 'https://notebooklm.google.com', price: '免费' },
  { name: '秘塔 AI 搜索', desc: '无广告的结构化 AI 搜索，适合快速调研资料并生成大纲。', url: 'https://metaso.cn', price: '免费+付费' },
  { name: 'Gamma', desc: '输入一句话或大纲即可自动生成排版美观的演示文稿与页面。', url: 'https://gamma.app', price: '免费+付费' },
  { name: 'Notion AI', desc: '嵌入笔记与知识库的 AI 助手，适合总结文档、润色与整理待办。', url: 'https://www.notion.so/product/ai', price: '付费' }
]" />

## 图像与视频创作

<ToolCardGrid :items="[
  { name: 'Midjourney', desc: '审美和画面质感领先的 AI 绘画工具，适合封面、海报与概念设计。', url: 'https://www.midjourney.com', price: '付费' },
  { name: '即梦 AI', desc: '字节跳动推出的图像与视频生成平台，中文提示词友好、国内直连。', url: 'https://jimeng.jianying.com', price: '免费+付费' },
  { name: '可灵 AI', desc: '快手推出的 AI 视频生成工具，动作自然度与运镜表现突出。', url: 'https://klingai.kuaishou.com', price: '免费+付费' },
  { name: 'Canva 可画', desc: '模板丰富的在线设计工具，配合 AI 抠图与文案生成快速出图。', url: 'https://www.canva.cn', price: '免费+付费' }
]" />

## 编程与建站工具

<ToolCardGrid :items="[
  { name: 'Cursor', desc: '当下最流行的 AI 代码编辑器，擅长跨文件理解和 Vibe Coding 实战。', url: 'https://www.cursor.com', price: '免费+付费' },
  { name: 'Claude Code', desc: '终端里的 AI 编程助手，擅长自主规划、改代码、跑测试一条龙。', url: 'https://www.anthropic.com/claude-code', price: '付费' },
  { name: 'TRAE', desc: '界面清爽、中文体验好的 AI IDE，对国内新手非常友好。', url: 'https://www.trae.ai', price: '免费+付费' },
  { name: 'Cloudflare Pages', desc: '绑定 GitHub 自动构建部署静态网站，个人知识库可 0 服务器成本上线。', url: 'https://pages.cloudflare.com', price: '免费' }
]" />
