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
  task: string
  shortTitle: string
  items: LearningPathItem[]
}

// Only presentation order changes. IDs and membership stay stable for saved progress.
function readingList(...links: string[]): LearningPathItem[] {
  return links.map(id => {
    const lesson = lessonsByUrl.get(id)
    if (!lesson) throw new Error('Unknown learning path item: ' + id)
    return { id, url: id, title: lesson.text }
  })
}

const paths: LearningPath[] = [
  {
    key: 'basics',
    title: '1. AI 零基础入门',
    shortTitle: '入门',
    goal: '从一条通知看懂 AI 能做什么，学会找证据，最后亲手跑一次倒计时。',
    task: '用五秒倒计时做测试。连续按两次开始，确认倒计时没有加速。',
    items: readingList(
      '/kb/01-basics', '/kb/ai-boundaries', '/kb/ai-tokens-context', '/kb/ai-rag-kb', '/kb/02-quick-start'
    )
  },
  {
    key: 'tools',
    title: '2. AI 工具使用与办公提效',
    shortTitle: '办公',
    goal: '从一份长报告中找出原始数据，核算一张表，再写出一页汇报。',
    task: '遮住 AI 写的结论，只看出处、数字和单位，能否独立复算？',
    items: readingList(
      '/kb/models-guide', '/kb/ai-search-reading', '/kb/office-efficiency', '/kb/data-analysis', '/kb/content-creation'
    )
  },
  {
    key: 'prompts',
    title: '3. 提示词与人机协作',
    shortTitle: '提问',
    goal: '把一句含糊的要求改成能复用的模板，用两份不同材料检验它。',
    task: '换一份没写截止时间的通知，看模板能否把时间标为待确认。',
    items: readingList(
      '/prompts/', '/kb/04-ai-workflow', '/kb/ai-verification', '/prompts/square'
    )
  },
  {
    key: 'coding',
    title: '4. AI 编程与建站实战',
    shortTitle: '编程',
    goal: '做一个课堂点名器，排查同名与刷新问题，在手机上检查布局，再了解发布方式。',
    task: '输入两个同名学生，用不同编号逐个核对。再缩窄窗口，检查长名字有没有挡住按钮。',
    items: readingList(
      '/kb/coding-intro', '/kb/coding-vibe-core', '/kb/tool-trae', '/kb/coding-context-debug', '/kb/coding-ui-polish', '/kb/deploy-github-cloudflare'
    )
  },
  {
    key: 'agent',
    title: '5. MCP、Agent 与 Skills',
    shortTitle: '智能体',
    goal: '让助手读一份练习材料，检查它何时调用工具、何时应停，再把检查步骤写成 Skill。',
    task: '只改原文中的日期，重新运行，检查返回的日期和引用是否一起更新。',
    items: readingList(
      '/agent/', '/agent/mcp', '/agent/skills', '/agent/automation-hooks', '/agent/cases'
    )
  },
  {
    key: 'edu',
    title: '6. AI + 学习与教育',
    shortTitle: '教育',
    goal: '从错题、文献和课堂提问里找依据，用数学实验检验一个猜想。',
    task: '对照平方函数和立方函数在原点的切线，举例说明导数为零时还要检查什么。',
    items: readingList(
      '/edu/', '/edu/student-math-english', '/edu/student-research', '/edu/teacher-design', '/edu/math-lab'
    )
  }
]

// A route hint affects navigation only. History, progress and favorites use item.id.
export const LEARNING_PATHS = paths.map(path => ({
  ...path,
  items: path.items.map(item => ({ ...item, url: item.id + '?learn=' + path.key }))
}))
