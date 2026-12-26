export interface LearningPathItem {
  id: string
  title: string
  url: string
}

export interface LearningPath {
  key: string
  title: string
  goal: string
  items: LearningPathItem[]
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    key: 'basics',
    title: '1. AI 零基础入门',
    goal: '看懂 AI 是如何进化、为什么会胡编，以及如何用好第一款工具。',
    items: [
      { id: '/kb/01-basics', title: '01 AI 是如何进化的', url: '/kb/01-basics' },
      { id: '/kb/ai-boundaries', title: '02 AI 的能力边界与幻觉', url: '/kb/ai-boundaries' },
      { id: '/kb/02-quick-start', title: '03 快速上手第一个作品', url: '/kb/02-quick-start' },
      { id: '/kb/ai-tokens-context', title: '05 Token 与上下文窗口全解', url: '/kb/ai-tokens-context' },
      { id: '/kb/ai-rag-kb', title: '06 RAG 与个人知识库', url: '/kb/ai-rag-kb' }
    ]
  },
  {
    key: 'tools',
    title: '2. AI 工具使用与办公提效',
    goal: '选对主力大模型，把表格、PPT、文档精读和数据分析效率提起来。',
    items: [
      { id: '/kb/models-guide', title: '11 2026 主流大模型怎么选', url: '/kb/models-guide' },
      { id: '/kb/ai-search-reading', title: '12 AI 搜索与长文档精读', url: '/kb/ai-search-reading' },
      { id: '/kb/office-efficiency', title: '21 AI + 办公提效全攻略', url: '/kb/office-efficiency' },
      { id: '/kb/content-creation', title: '22 AI + 内容创作与去 AI 味', url: '/kb/content-creation' },
      { id: '/kb/data-analysis', title: '24 AI 数据分析与可视化入门', url: '/kb/data-analysis' }
    ]
  },
  {
    key: 'prompts',
    title: '3. 提示词与人机协作',
    goal: '学会“人做架构师、AI 做执行者”的提问心法与结果验证方法。',
    items: [
      { id: '/kb/04-ai-workflow', title: '31 人机协作哲学：人做架构师', url: '/kb/04-ai-workflow' },
      { id: '/kb/ai-verification', title: '32 AI 结果验证与把关指南', url: '/kb/ai-verification' },
      { id: '/prompts/', title: '提示词入门心法', url: '/prompts/' },
      { id: '/prompts/square', title: 'AI 提示词广场实战', url: '/prompts/square' }
    ]
  },
  {
    key: 'coding',
    title: '4. AI 编程与建站实战',
    goal: '用自然语言从零做出可运行的网页小工具并免费部署上线。',
    items: [
      { id: '/kb/coding-intro', title: '41 AI 编程是什么', url: '/kb/coding-intro' },
      { id: '/kb/coding-vibe-core', title: '42 Vibe Coding 的核心思想', url: '/kb/coding-vibe-core' },
      { id: '/kb/tool-trae', title: 'TRAE 独立使用教程', url: '/kb/tool-trae' },
      { id: '/kb/coding-context-debug', title: '46 上下文与死循环急救指南', url: '/kb/coding-context-debug' },
      { id: '/kb/coding-ui-polish', title: '47 做出不显廉价的高颜值网页', url: '/kb/coding-ui-polish' },
      { id: '/kb/deploy-github-cloudflare', title: 'GitHub 与 Cloudflare 部署', url: '/kb/deploy-github-cloudflare' }
    ]
  },
  {
    key: 'agent',
    title: '5. MCP、Agent 与 Skills',
    goal: '理解智能体如何调用工具、连接外部服务与沉淀个人技能包。',
    items: [
      { id: '/agent/', title: '01 什么是智能体（Agent）', url: '/agent/' },
      { id: '/agent/mcp', title: '02 MCP 原理与安装配置', url: '/agent/mcp' },
      { id: '/agent/skills', title: '03 Skills 规范与编写实战', url: '/agent/skills' },
      { id: '/agent/automation-hooks', title: '05 Hooks 自动化与安全权限', url: '/agent/automation-hooks' },
      { id: '/agent/cases', title: '06 经验证的 3 个实战案例', url: '/agent/cases' }
    ]
  },
  {
    key: 'edu',
    title: '6. AI + 学习与教育',
    goal: '面向大学生学习与教师备课、可视化数学实验的特色实践。',
    items: [
      { id: '/edu/', title: 'AI + 教育专区总览与红线', url: '/edu/' },
      { id: '/edu/student-math-english', title: '01 高数、教材与英语学习', url: '/edu/student-math-english' },
      { id: '/edu/student-research', title: '02 文献搜索与论文精读', url: '/edu/student-research' },
      { id: '/edu/teacher-design', title: '03 AI 教学设计与课件制作', url: '/edu/teacher-design' },
      { id: '/edu/math-lab', title: '05 交互式数学实验室', url: '/edu/math-lab' }
    ]
  }
]
