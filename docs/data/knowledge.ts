// Each existing page has one home. Its URL is also its progress / favorite ID.
// Other sections can link to it without adding another step to the reading order.
export interface Lesson {
  link: string
  text: string
  detail: string
}

interface Topic {
  slug: string
  title: string
  intro: string
  items: Lesson[]
}

const lesson = (link: string, text: string, detail: string): Lesson => ({ link, text, detail })

export const roadmap = lesson('/kb/roadmap', '六条学习路线', '按目标选路线，查看进度并继续上次的练习。')
export const siteLinks = [
  lesson('/resources/about', '关于本站与内容纠错', '了解内容范围，反馈失效链接和需要更新的教程。'),
  lesson('/resources/privacy', '隐私与数据说明', '查阅本机记录与账户数据的相关说明。')
]

// Keep the original group anchors for existing links to the overview.
const catalog = [
  { id: 'start', title: 'AI 基础与认知', topics: [
    {
      slug: 'basics', title: 'AI 零基础入门', intro: '从一次对话开始，分清模型能写什么、能查什么、能做什么。',
      items: [
        lesson('/kb/01-basics', '第一次用 AI，从对话到行动', '用两门课的通知认识大语言模型、注意力和工具调用。'),
        lesson('/kb/ai-boundaries', 'AI 的能力边界与幻觉', '试一道少了人数的平均分题，看看回答里哪些条件是猜出来的。'),
        lesson('/kb/ai-verification', '如何核实 AI 的回答', '对照原文和修订通知，找到能支持每个结论的那句话。')
      ]
    },
    {
      slug: 'concepts', title: 'AI 核心概念百科', intro: '从 Token 到 RAG，把聊天、检索和训练放到同一个例子里理解。',
      items: [
        lesson('/kb/glossary', '36 个 AI 名词速查', '从 LLM、Embedding、向量数据库查到 API、工作流和多智能体。'),
        lesson('/kb/ai-tokens-context', 'Token 与上下文窗口', '把同一个要求放进长短两段对话，观察模型什么时候会漏看。'),
        lesson('/kb/ai-rag-kb', 'RAG 与个人知识库', '用两份相互冲突的课表，区分检索出错和理解出错。'),
        lesson('/kb/ai-finetune-vs-rag', '提示词、检索和微调', '资料变了、格式错了、语气不合适，分别应该改哪里？')
      ]
    },
    {
      slug: 'models', title: '模型选型与资料检索', intro: '用同一份材料对比不同助手，分辨事实、推断和遗漏。',
      items: [
        lesson('/kb/models-guide', '主流模型怎么选', '从 ChatGPT、Claude、Gemini、DeepSeek、Kimi 和千问中选两个做对照。'),
        lesson('/kb/ai-search-reading', 'AI 搜索与长文档精读', '核查 PDF 中的表格、样本和页码，判断谁找到了真正的出处。')
      ]
    }
  ] },
  { id: 'practice', title: '多模态与高效办公', topics: [
    {
      slug: 'prompts', title: '提示词与人机协作', intro: '给出背景、示例和约束，逐步把一句要求变成可复用的模板。',
      items: [
        lesson('/prompts/', '第一次写提示词', '给助手一个明确的对象、任务和交付形式，再用例子纠偏。'),
        lesson('/kb/04-ai-workflow', '拼出一条可靠的指令', '动手组合角色、任务、约束和示例，让未确定的字段保留为空。'),
        lesson('/prompts/square', '提示词广场', '按场景挑模板，填写变量、预览、复制和收藏。'),
        lesson('/prompts/learning', '学习、精读与调研模板', '拿到分步提示，练习追问、对照原文和检验理解。')
      ]
    },
    {
      slug: 'office', title: '办公与数据分析', intro: '整理会议、处理表格，把杂乱记录变成能核对的汇报。',
      items: [
        lesson('/kb/office-efficiency', '表格、PPT 与会议纪要', '试算 Excel 和 WPS 公式，检查跨月日期，再把结论写进幻灯片。'),
        lesson('/kb/data-analysis', '数据分析与可视化', '先检查缺失值、重复记录和统计口径，再决定用哪种图表。'),
        lesson('/prompts/office', '办公提示词模板', '直接取用会议纪要、表格公式、演示大纲和周报模板。')
      ]
    },
    {
      slug: 'creation', title: '图像、视频与写作', intro: '从一段原稿到配图与短视频，练习表达、构图和分镜。',
      items: [
        lesson('/kb/content-creation', '从素材到文章与口播', '同一份记录写给三种读者，删掉空话并保留能核对的细节。'),
        lesson('/prompts/writing', '写作与改稿模板', '把口语草稿改成短文，调整语气，找出没有依据的句子。'),
        lesson('/kb/image-video-guide', 'AI 绘画与视频生成', '把主体、景别、光线和运镜分开描述，固定画面再加入动作。'),
        lesson('/prompts/creative', '画面与视频脚本模板', '从画面描述到一分钟口播，按镜头组织提示词。')
      ]
    }
  ] },
  { id: 'build', title: 'AI 编程与建站', topics: [
    {
      slug: 'coding', title: '网页基础与 Vibe Coding', intro: '从第一个网页出发，逐步学会描述需求、读代码和验证改动。',
      items: [
        lesson('/kb/coding-intro', 'AI 编程是什么', '一个待办事项刷新后消失了，谁负责把它保存下来？'),
        lesson('/kb/coding-roadmap', '从按钮到完整作品', '把交互、手机布局和交付拆成几次可以单独完成的练习。'),
        lesson('/kb/skill-web-basics', 'HTML、CSS 与 JavaScript', '分别找到网页中的内容、样式和事件处理。'),
        lesson('/kb/02-quick-start', '动手做一个番茄钟', '用五秒倒计时验证开始、暂停和重置，再改成自己的专注时长。'),
        lesson('/kb/coding-vibe-core', 'Vibe Coding 入门', '以一笔账为例，把口头需求写成可以检查的动作。'),
        lesson('/kb/coding-vibe-workflow', '分步迭代与测试', '给番茄钟加休息模式，验证切换、计数和旧功能。'),
        lesson('/kb/coding-ui-polish', '网页排版与手机适配', '找出挤出屏幕的长标题、按钮或表格，检查深浅色。')
      ]
    },
    {
      slug: 'editors', title: '四款 AI 编程工具', intro: '认识编辑器和命令行，在同一份练习项目上比较使用方式。',
      items: [
        lesson('/kb/03-coding-tools', '编程工具怎么选', '用同一个按钮故障比较助手定位、修改和解释差异的过程。'),
        lesson('/kb/coding-setup', '工作目录与首次配置', '核对项目位置和修改范围，避免改错副本。'),
        lesson('/kb/tool-cursor', 'Cursor 与响应式布局', '改一张手机上也能读的简介卡，检查长文本换行。'),
        lesson('/kb/tool-codex', 'Codex 与深色开关', '约定系统偏好和用户选择的优先级，再检查刷新后的状态。'),
        lesson('/kb/tool-claude-code', 'Claude Code 与死链排查', '从一个失效地址反查源文件，修复后重新验证。'),
        lesson('/kb/tool-trae', 'TRAE 与课堂点名器', '让两位同名学生都能被抽到，用稳定编号区分记录。')
      ]
    },
    {
      slug: 'product', title: '需求设计与成本估算', intro: '从谁会用、怎样验收到运行成本，判断第一版值得做多大。',
      items: [
        lesson('/kb/skill-prd-rules', '需求文档与项目规则', '把用户目标、首版范围和长期约束分别写清，避免功能越加越多。'),
        lesson('/kb/coding-safety-cost', '使用成本与安全边界', '区分开发投入与运行开销，估算重试和失败带来的额外调用。')
      ]
    },
    {
      slug: 'projects', title: '小工具与网站实战', intro: '选一个自己用得上的小工具，从样例输入开始检验设计。',
      items: [
        lesson('/kb/project-kb-resume', '个人知识库与简历网站', '练习公开阅读、页面直达和作品链接。'),
        lesson('/kb/project-ddl-planner', 'DDL 看板与学习计划', '处理截止日期、跨日倒计时和任务排序。'),
        lesson('/kb/project-edu-tools', '数学工具与评语助手', '处理函数退化的情况，检查评语有没有依据。'),
        lesson('/kb/project-prompt-manager', '提示词管理器', '设计变量、收藏和备份，尝试重复导入同一份数据。'),
        lesson('/kb/project-assistant-expense', '学习助手与记账工具', '给错题和支出分配稳定编号，用小账单手算核对分类。')
      ]
    },
    {
      slug: 'deployment', title: '网站开发与部署', intro: '弄清从本机文件到公开网址的每一步，定位网页和接口故障。',
      items: [
        lesson('/kb/skill-architecture', '前端、后端与数据库', '沿着一次收藏操作判断哪些内容留在浏览器，哪些交给服务端。'),
        lesson('/kb/skill-git-files', 'Git、GitHub 与版本恢复', '在演示里撤回一次错误修改，保留之后仍然有用的改动。'),
        lesson('/kb/skill-security-env', '环境变量与 API Key', '分辨浏览器能读到的配置和只能留在服务端的凭据。'),
        lesson('/kb/deploy-build-local', '本地构建与预览', '核对目录和构建输出，先在本机检查文章与图片。'),
        lesson('/kb/deploy-github-cloudflare', 'GitHub 与 Cloudflare', '区分 Pages 静态托管和 Workers 接口，排查登录 404。'),
        lesson('/kb/deploy-domain-ops', '域名、HTTPS 与更新', '从首页和文章直达结果，逐层检查解析、路径与缓存。'),
        lesson('/kb/coding-deploy', '网站部署速查', '按症状回看发布前后容易遗漏的步骤。')
      ]
    }
  ] },
  { id: 'agents', title: 'Agent 与自动化', topics: [
    {
      slug: 'agents', title: 'Agent 智能体', intro: '沿着一次任务，看看智能体如何选工具、读结果和决定何时停下。',
      items: [
        lesson('/agent/', 'Agent 怎样完成任务', '切换工具是否可用，观察行动和反馈如何改变下一步。'),
        lesson('/agent/openclaw', '个人助手与 OpenClaw', '评估使用场景与权限边界，先想清哪些资料可以交给助手。'),
        lesson('/agent/cases', '三种任务的验收方法', '把链接核查、资料整理等任务拆成可复做的样例。'),
        lesson('/kb/coding-advanced', '多智能体协作与验证', '让多个助手分工前，先约定输入、输出和交接标准。')
      ]
    },
    {
      slug: 'automation', title: 'MCP、Skills 与 Hooks', intro: '把连接外部工具、复用做法和自动触发三个问题拆开处理。',
      items: [
        lesson('/agent/mcp', 'MCP 如何连接工具', '只读打开一份练习文件，改一个时间，再确认读到的是新内容。'),
        lesson('/agent/skills', '编写自己的 Skill', '把重复的检查步骤写进 SKILL.md，明确何时适用。'),
        lesson('/agent/automation-hooks', 'Hooks 与自动触发', '保存一次却构建两次，沿着事件日志找出重复触发的原因。'),
        lesson('/kb/skill-agent-mcp-test', '编程自动化与排查', '逐项检查工具连接、任务说明和实际运行结果。')
      ]
    }
  ] },
  { id: 'education', title: 'AI + 教育与数学', topics: [
    {
      slug: 'study', title: '大学生自学与论文精读', intro: '拆解高数错题、核对英文文献，再为自己安排一次复习。',
      items: [
        lesson('/edu/student-math-english', '高数错题与英语学习', '把直接要答案改为逐次要提示，合上解答再做一道。'),
        lesson('/edu/student-research', '文献搜索与论文精读', '查回原句、方法和表注，区分作者的发现与你的推断。'),
        lesson('/edu/study-planner', '个人学习计划', '把目标拆成可以独立检查的任务，按日期安排练习。')
      ]
    },
    {
      slug: 'education', title: '教师备课与数学实验', intro: '从一条有争议的判断出发，准备课堂提问、分层作业和图像实验。',
      items: [
        lesson('/edu/', '学生与教师的学习入口', '从一个关于导数的误解出发，分别设计自测和课堂提问。'),
        lesson('/edu/teacher-design', '教师备课与课堂提问', '用一次投票、一个反例和一段证明，准备函数单调性课。'),
        lesson('/edu/teacher-eval-visual', '作业评价与分层反馈', '根据学生漏掉的条件，设计不同的追问。'),
        lesson('/edu/math-lab', '数学实验室', '拖动二次函数和导数切线，或者反复抛硬币观察频率。')
      ]
    }
  ] },
  { id: 'explore', title: '资料与答疑', topics: [
    {
      slug: 'resources', title: 'AI 学习资源', intro: '找公开资料、开源模板和适合自己当前任务的练习。',
      items: [
        lesson('/resources/', '学习资源总览', '按场景找资料，找到适合今天的练习。'),
        lesson('/resources/use-cases', '五个日常使用场景', '从办公、学习、创作、调研和日常小工具里挑一道练习。'),
        lesson('/prompts/awesome-repos', '开源教程、提示词与 Skills', '从鱼皮的编程教程和卡兹克的 Skills 找练习，也可以查李继刚、向阳乔木、宝玉和歸藏的资料。')
      ]
    },
    {
      slug: 'faq', title: '新手答疑与故障排查', intro: '从遇到的现象出发，找出应该先查哪一步。',
      items: [
        lesson('/resources/faq', '新手常见问题 20 问', '从工具选型、对话失忆到网站报错，按问题定位答案。'),
        lesson('/kb/coding-context-debug', 'AI 反复修不好怎么办', '把故障缩小到一个动作，记录刷新前后的变化。'),
        lesson('/kb/coding-projects-faq', '项目排错与复现步骤', '跟着截止日看板排查时间、状态和更新问题。')
      ]
    }
  ] }
] satisfies { id: string, title: string, topics: Topic[] }[]

// Readers pick one of several alternatives in these guides.
const pickOne = new Set(['editors', 'projects', 'faq', 'resources', 'creation', 'education', 'study'])

export const collections = catalog.map(group => ({
  ...group,
  topics: group.topics.map(topic => ({
    ...topic,
    sequential: !pickOne.has(topic.slug),
    collection: group.id,
    groupTitle: group.title,
    link: '/kb/topics/' + topic.slug
  }))
}))
export const topics = collections.flatMap(group => group.topics)
export const lessons = topics.flatMap(topic => topic.items)
export const lessonsByUrl = new Map(lessons.map(item => [item.link, item]))

export function topicFor(url: string) {
  return topics.find(t => t.link === url || t.items.some(item => item.link === url))
}
