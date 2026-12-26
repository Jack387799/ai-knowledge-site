import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'XP Studio AI 知识库',
  description: '分区分模块的 AI 科普知识库、实用提示词与精选工具导航站',
  lastUpdated: true,
  markdown: {
    // Keep syntax highlighting legible on the paper and charcoal surfaces.
    codeTransformers: [{
      name: 'xp-code-contrast',
      postprocess(html) {
        return html.replaceAll('--shiki-light:#E36209', '--shiki-light:#974600')
          .replaceAll('--shiki-dark:#6A737D', '--shiki-dark:#ADB6C3')
      }
    }],
    config(md) {
      md.renderer.rules.table_open = () => '<div class="xp-table"><table>'
      md.renderer.rules.table_close = () => '</table></div>\n'
    }
  },
  cleanUrls: true,
  sitemap: {
    hostname: 'https://xpstudioai.bond',
    transformItems(items) {
      return items.filter(
        (item) =>
          !item.url.startsWith('tutorials/') &&
          !item.url.startsWith('library/') &&
          item.url !== 'about'
      )
    }
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#2563eb' }],
    ['meta', { name: 'keywords', content: 'AI知识库,AI科普,AI提示词,MCP,Agent,AI工具导航' }]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'XP Studio AI',
    nav: [
      { text: '首页', link: '/' },
      { text: 'AI 知识库', link: '/kb/' },
      { text: 'AI 工具', link: '/tools/' },
      { text: '提示词', link: '/prompts/square' },
      { text: 'MCP & Agent', link: '/agent/' },
      { text: 'AI + 教育', link: '/edu/' },
      { text: '学习资源', link: '/resources/' }
    ],
    sidebar: {
      '/kb/': [
        {
          text: '入门起步',
          collapsed: false,
          items: [
            { text: '00 AI 知识库简介', link: '/kb/' },
            { text: '01 AI 是如何进化的', link: '/kb/01-basics' },
            { text: '02 AI 的能力边界与幻觉', link: '/kb/ai-boundaries' },
            { text: '03 快速上手第一个作品', link: '/kb/02-quick-start' },
            { text: '04 零基础 AI 学习路线', link: '/kb/roadmap' },
            { text: '05 Token 与上下文窗口全解', link: '/kb/ai-tokens-context' },
            { text: '06 RAG 与个人知识库', link: '/kb/ai-rag-kb' },
            { text: '07 微调 vs 提示词 vs RAG', link: '/kb/ai-finetune-vs-rag' }
          ]
        },
        {
          text: '10 大模型与选型',
          collapsed: false,
          items: [
            { text: '11 2026 主流大模型怎么选？', link: '/kb/models-guide' },
            { text: '12 AI 搜索与长文档精读', link: '/kb/ai-search-reading' }
          ]
        },
        {
          text: '20 办公与创作实战',
          collapsed: false,
          items: [
            { text: '21 AI + 办公提效全攻略', link: '/kb/office-efficiency' },
            { text: '22 AI + 内容创作与去 AI 味', link: '/kb/content-creation' },
            { text: '23 AI 图像与视频描述词公式', link: '/kb/image-video-guide' },
            { text: '24 AI 数据分析与可视化入门', link: '/kb/data-analysis' }
          ]
        },
        {
          text: '30 提问技巧与方法论',
          collapsed: false,
          items: [
            { text: '31 人机协作哲学：人做架构师', link: '/kb/04-ai-workflow' },
            { text: '32 AI 结果验证与把关指南', link: '/kb/ai-verification' }
          ]
        },
        {
          text: '40 AI 编程：零基础入门',
          collapsed: false,
          items: [
            { text: '41 AI 编程是什么', link: '/kb/coding-intro' },
            { text: '42 Vibe Coding 的核心思想', link: '/kb/coding-vibe-core' },
            { text: '43 如何选择 AI 编程工具', link: '/kb/03-coding-tools' },
            { text: '44 用自然语言做第一个网页', link: '/kb/02-quick-start' },
            { text: '45 AI 编程学习路线', link: '/kb/coding-roadmap' },
            { text: '46 上下文与死循环急救指南', link: '/kb/coding-context-debug' },
            { text: '47 做出不显廉价的高颜值网页', link: '/kb/coding-ui-polish' },
            { text: '48 AI 编程安全与成本控制', link: '/kb/coding-safety-cost' }
          ]
        },
        {
          text: '45 主流 AI 编程工具教程',
          collapsed: false,
          items: [
            { text: 'TRAE 独立使用教程', link: '/kb/tool-trae' },
            { text: 'Cursor 独立使用教程', link: '/kb/tool-cursor' },
            { text: 'OpenAI Codex 独立教程', link: '/kb/tool-codex' },
            { text: 'Claude Code 独立教程', link: '/kb/tool-claude-code' }
          ]
        },
        {
          text: '50 核心开发技能（AI 协作）',
          collapsed: true,
          items: [
            { text: 'HTML / CSS / JS 基础认知', link: '/kb/skill-web-basics' },
            { text: '前端、后端与数据库的区别', link: '/kb/skill-architecture' },
            { text: 'Git、GitHub 与文件管理', link: '/kb/skill-git-files' },
            { text: 'PRD、AGENTS.md 与规则', link: '/kb/skill-prd-rules' },
            { text: '环境变量与 API Key 安全', link: '/kb/skill-security-env' },
            { text: 'Skills、MCP 与自动化排查', link: '/kb/skill-agent-mcp-test' },
            { text: 'Vibe Coding 实战与 Prompt', link: '/kb/coding-vibe-workflow' },
            { text: '进阶：四层验证与多 Agent 契约', link: '/kb/coding-advanced' }
          ]
        },
        {
          text: '55 网站开发与部署',
          collapsed: true,
          items: [
            { text: '定位、AI 生成与本地预览', link: '/kb/deploy-build-local' },
            { text: 'GitHub 与 Cloudflare Pages', link: '/kb/deploy-github-cloudflare' },
            { text: '域名、HTTPS、更新与回滚', link: '/kb/deploy-domain-ops' },
            { text: '精简部署速查', link: '/kb/coding-deploy' }
          ]
        },
        {
          text: '60 原创项目实战（10 个项目）',
          collapsed: true,
          items: [
            { text: '项目 1&2：知识库与简历网站', link: '/kb/project-kb-resume' },
            { text: '项目 3&4：DDL 看板与学习计划', link: '/kb/project-ddl-planner' },
            { text: '项目 5&6：数学工具与评语生成', link: '/kb/project-edu-tools' },
            { text: '项目 7：AI 提示词管理工具', link: '/kb/project-prompt-manager' },
            { text: '项目 8：多人社交推理小游戏', link: '/kb/project-social-game' },
            { text: '项目 9&10：学习助手与支出工具', link: '/kb/project-assistant-expense' },
            { text: '工具配置与常见排查', link: '/kb/coding-setup' },
            { text: '典型实战与 6 大故障排查', link: '/kb/coding-projects-faq' }
          ]
        },
        {
          text: '70 AI 核心概念大全',
          collapsed: false,
          items: [
            { text: '71 从对话到智能体：原理与边界', link: '/kb/01-basics' },
            { text: '72 AI 高频名词图解词典', link: '/kb/glossary' }
          ]
        }
      ],
      '/prompts/': [
        {
          text: 'AI 提示词专区',
          collapsed: false,
          items: [
            { text: '00 提示词入门心法', link: '/prompts/' },
            { text: '05 AI 提示词广场（筛选/复制）', link: '/prompts/square' },
            { text: '10 写作与去 AI 味模板', link: '/prompts/writing' },
            { text: '20 办公、Excel 与 PPT 模板', link: '/prompts/office' },
            { text: '30 学习、精读与调研模板', link: '/prompts/learning' },
            { text: '40 图像、视频与建站模板', link: '/prompts/creative' },
            { text: '50 全网开源 Prompt 与 Skills 宝库', link: '/prompts/awesome-repos' }
          ]
        }
      ],
      '/agent/': [
        {
          text: 'MCP & Agent 科普专区',
          collapsed: false,
          items: [
            { text: '01 什么是智能体（Agent）？', link: '/agent/' },
            { text: '02 MCP 原理与安装配置', link: '/agent/mcp' },
            { text: '03 Skills 规范与编写实战', link: '/agent/skills' },
            { text: '04 开源助手 OpenClaw 科普', link: '/agent/openclaw' },
            { text: '05 Hooks 自动化与安全权限', link: '/agent/automation-hooks' },
            { text: '06 3 个可复做的实战案例', link: '/agent/cases' }
          ]
        }
      ],
      '/resources/': [
        {
          text: '学习资源',
          collapsed: false,
          items: [
            { text: '资源总览', link: '/resources/' },
            { text: '5 大高频应用场景清单', link: '/resources/use-cases' },
            { text: '新手常见问题 FAQ', link: '/resources/faq' },
            { text: '隐私与数据说明', link: '/resources/privacy' },
            { text: '关于本站', link: '/resources/about' }
          ]
        }
      ],
      '/edu/': [
        {
          text: 'AI + 教育特色专区',
          collapsed: false,
          items: [
            { text: '专区总览与使用红线', link: '/edu/' },
            { text: '01 大学生学习（上）：高数/教材/英语', link: '/edu/student-math-english' },
            { text: '02 大学生学习（下）：文献/论文/导图', link: '/edu/student-research' },
            { text: '03 教师教学（上）：教学设计/课件/提问', link: '/edu/teacher-design' },
            { text: '04 教师教学（下）：可视化/作业/评价', link: '/edu/teacher-eval-visual' },
            { text: '05 交互式数学实验室（可拖动）', link: '/edu/math-lab' },
            { text: '06 个人学习计划管理器', link: '/edu/study-planner' }
          ]
        }
      ]
    },
    outline: {
      level: [2, 3],
      label: '本页大纲'
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },
    lastUpdated: {
      text: '最后更新'
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索',
            buttonAriaLabel: '搜索全站内容'
          },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },
    footer: {
      message: '基于 VitePress 构建 · 内容持续更新中',
      copyright: '© 2026 XP Studio AI 知识库'
    }
  }
})
