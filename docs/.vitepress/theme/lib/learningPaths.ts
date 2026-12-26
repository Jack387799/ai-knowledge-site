import { lessonsByUrl } from '../../../data/knowledge'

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

// Preserve the saved page IDs, sequence and denominators of all six routes.
function readingList(...links: string[]): LearningPathItem[] {
  return links.map(id => {
    const lesson = lessonsByUrl.get(id)
    if (!lesson) throw new Error('Unknown learning path item: ' + id)
    return { id, url: id, title: lesson.text }
  })
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    key: 'basics',
    title: '1. AI 零基础入门',
    goal: '认识模型和幻觉，动手做一个计时器，再探索上下文与个人知识库。',
    items: readingList(
      '/kb/01-basics', '/kb/ai-boundaries', '/kb/02-quick-start', '/kb/ai-tokens-context', '/kb/ai-rag-kb'
    )
  },
  {
    key: 'tools',
    title: '2. AI 工具使用与办公提效',
    goal: '选对主力大模型，把表格、PPT、文档精读和数据分析效率提起来。',
    items: readingList(
      '/kb/models-guide', '/kb/ai-search-reading', '/kb/office-efficiency', '/kb/content-creation', '/kb/data-analysis'
    )
  },
  {
    key: 'prompts',
    title: '3. 提示词与人机协作',
    goal: '学会“人做架构师、AI 做执行者”的提问心法与结果验证方法。',
    items: readingList(
      '/kb/04-ai-workflow', '/kb/ai-verification', '/prompts/', '/prompts/square'
    )
  },
  {
    key: 'coding',
    title: '4. AI 编程与建站实战',
    goal: '用自然语言做一个网页小工具，学会排错、适配手机和检查部署。',
    items: readingList(
      '/kb/coding-intro', '/kb/coding-vibe-core', '/kb/tool-trae', '/kb/coding-context-debug', '/kb/coding-ui-polish', '/kb/deploy-github-cloudflare'
    )
  },
  {
    key: 'agent',
    title: '5. MCP、Agent 与 Skills',
    goal: '理解智能体如何调用工具、连接外部服务与沉淀个人技能包。',
    items: readingList(
      '/agent/', '/agent/mcp', '/agent/skills', '/agent/automation-hooks', '/agent/cases'
    )
  },
  {
    key: 'edu',
    title: '6. AI + 学习与教育',
    goal: '面向大学生学习与教师备课、可视化数学实验的特色实践。',
    items: readingList(
      '/edu/', '/edu/student-math-english', '/edu/student-research', '/edu/teacher-design', '/edu/math-lab'
    )
  }
]
