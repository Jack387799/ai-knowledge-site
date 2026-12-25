---
aside: false
---

<script setup>
const tools = [
  { name: 'DeepSeek', category: '对话与综合助手', desc: '国内直连、性价比极高的通用与推理大模型，中文表达自然，日常问答与写作首选。', url: 'https://chat.deepseek.com', price: '免费', direct: true, color: '#2563eb' },
  { name: 'Kimi', category: '对话与综合助手', desc: '月之暗面出品，擅长超长中文文档、财报、论文无损解析与资料检索。', url: 'https://kimi.ai', price: '免费+付费', direct: true, color: '#1d4ed8' },
  { name: '通义千问', category: '对话与综合助手', desc: '阿里云旗下全能中文 AI 助手，擅长日常办公文案、PPT 大纲与多模态交互。', url: 'https://tongyi.aliyun.com', price: '免费+付费', direct: true, color: '#6366f1' },
  { name: '豆包', category: '对话与综合助手', desc: '字节跳动出品，国内直连、响应快，适合日常对话、语音交流与轻办公。', url: 'https://www.doubao.com', price: '免费', direct: true, color: '#3b82f6' },
  { name: 'ChatGPT', category: '对话与综合助手', desc: 'OpenAI 出品，综合能力最均衡的通用 AI 助手，适合写作、问答与多模态交互。', url: 'https://chatgpt.com', price: '免费+付费', direct: false, color: '#10a37f' },
  { name: 'Claude', category: '对话与综合助手', desc: 'Anthropic 出品，长文本理解、写作质感与复杂代码能力非常出色。', url: 'https://claude.ai', price: '免费+付费', direct: false, color: '#d97706' },
  { name: 'Gemini', category: '对话与综合助手', desc: 'Google 推出的多模态大模型，与搜索及 Google 生态深度打通。', url: 'https://gemini.google.com', price: '免费+付费', direct: false, color: '#4f46e5' },

  { name: '秘塔 AI 搜索', category: '写作与办公效率', desc: '无广告的结构化 AI 搜索，适合快速调研资料、查文献并生成大纲。', url: 'https://metaso.cn', price: '免费+付费', direct: true, color: '#0ea5e9' },
  { name: 'NotebookLM', category: '写作与办公效率', desc: '上传 PDF/网页/文档后做总结、问答与播客，基于原文回答、幻觉率极低。', url: 'https://notebooklm.google.com', price: '免费', direct: false, color: '#059669' },
  { name: 'Gamma', category: '写作与办公效率', desc: '输入一句话或大纲即可自动生成排版美观的演示文稿与图文页面。', url: 'https://gamma.app', price: '免费+付费', direct: false, color: '#7c3aed' },
  { name: 'Notion AI', category: '写作与办公效率', desc: '嵌入笔记与知识库的 AI 助手，适合总结文档、润色与整理待办。', url: 'https://www.notion.so/product/ai', price: '付费', direct: true, color: '#334155' },

  { name: '即梦 AI', category: '图像与视频创作', desc: '字节跳动推出的图像与视频生成平台，中文提示词友好、国内直连。', url: 'https://jimeng.jianying.com', price: '免费+付费', direct: true, color: '#ec4899' },
  { name: '可灵 AI', category: '图像与视频创作', desc: '快手推出的 AI 视频生成工具，动作自然度与运镜表现突出。', url: 'https://klingai.kuaishou.com', price: '免费+付费', direct: true, color: '#f97316' },
  { name: 'Canva 可画', category: '图像与视频创作', desc: '模板丰富的在线设计工具，配合 AI 抠图与文案生成快速做海报封面。', url: 'https://www.canva.cn', price: '免费+付费', direct: true, color: '#06b6d4' },
  { name: 'Midjourney', category: '图像与视频创作', desc: '审美和画面质感领先的 AI 绘画工具，适合高端海报与概念设计。', url: 'https://www.midjourney.com', price: '付费', direct: false, color: '#1e293b' },

  { name: 'TRAE', category: '编程与建站工具', desc: '字节跳动出品的 AI 原生开发平台，融合 IDE 与 SOLO 模式，国内版（trae.cn）直连、中文体验友好。', url: 'https://www.trae.cn', price: '免费+付费', direct: true, color: '#16a34a' },
  { name: 'Cursor', category: '编程与建站工具', desc: '当下最流行的 AI 代码编辑器，擅长跨文件理解和 Vibe Coding 实战（Pro 约 $20/月起）。', url: 'https://www.cursor.com', price: '免费+付费', direct: false, color: '#111827' },
  { name: 'Claude Code', category: '编程与建站工具', desc: 'Anthropic 官方终端/IDE 编程 Agent，擅长自主规划、改代码与跑测试（需 Pro 等付费订阅）。', url: 'https://www.anthropic.com/pricing', price: '付费', direct: false, color: '#b45309' },
  { name: 'OpenAI Codex', category: '编程与建站工具', desc: '嵌入 ChatGPT 的编程 Agent，支持 Web、CLI、IDE 扩展与云端代码审查（Plus 约 $20/月起）。', url: 'https://openai.com/codex', price: '免费+付费', direct: false, color: '#10a37f' },
  { name: 'Cloudflare Pages', category: '编程与建站工具', desc: '绑定 GitHub 自动构建部署静态网站，个人知识库可 0 服务器成本上线。', url: 'https://pages.cloudflare.com', price: '免费', direct: false, color: '#ea580c' }
]
</script>

# 工具导航

按真实使用场景精选的 AI 工具，支持**关键词搜索**与**分类 / 含免费额度 / 国内直连**一键筛选。

<ToolsDirectory :tools="tools" />
