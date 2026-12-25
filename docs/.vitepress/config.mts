import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'AI 知识库',
  description: '结构化的 AI 入门教程、实用资料库与精选工具导航站',
  lastUpdated: true,
  cleanUrls: true,
  sitemap: {
    hostname: 'https://xpstudioai.bond'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#2563eb' }],
    ['meta', { name: 'keywords', content: 'AI教程,AI知识库,AI工具导航,提示词模板,大模型对比,MCP' }]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'AI 知识库',
    nav: [
      { text: '首页', link: '/' },
      { text: '入门教程', link: '/tutorials/' },
      { text: '办公与创作', link: '/tutorials/office-efficiency' },
      { text: '资料库', link: '/library/' },
      { text: '工具导航', link: '/tools/' },
      { text: '关于', link: '/about' }
    ],
    sidebar: {
      '/tutorials/': [
        {
          text: 'AI 基础科普',
          collapsed: false,
          items: [
            { text: '学习路线总览', link: '/tutorials/' },
            { text: '01 从对话到智能体：原理与边界', link: '/tutorials/01-basics' },
            { text: '02 10 分钟上手第一个 AI 作品', link: '/tutorials/02-quick-start' },
            { text: '03 主流 AI 编程工具怎么选', link: '/tutorials/03-coding-tools' },
            { text: '04 普通人用好 AI 的 5 步工作法', link: '/tutorials/04-ai-workflow' }
          ]
        },
        {
          text: '大模型与信息检索',
          collapsed: false,
          items: [
            { text: '2026 主流 AI 大模型怎么选？', link: '/tutorials/models-guide' },
            { text: 'AI 搜索与长文档阅读指南', link: '/tutorials/ai-search-reading' }
          ]
        },
        {
          text: 'AI 办公与内容创作',
          collapsed: false,
          items: [
            { text: 'AI + 办公提效全攻略', link: '/tutorials/office-efficiency' },
            { text: 'AI + 内容创作与去“AI 味”', link: '/tutorials/content-creation' },
            { text: 'AI 图像与视频创作入门', link: '/tutorials/image-video-guide' }
          ]
        },
        {
          text: '前沿智能体科普',
          collapsed: false,
          items: [
            { text: '什么是 MCP、Skills 和 OpenClaw？', link: '/tutorials/mcp-skills-agent' }
          ]
        }
      ],
      '/library/': [
        {
          text: '资料库',
          collapsed: false,
          items: [
            { text: '资料库总览', link: '/library/' },
            { text: '5 大高频应用场景清单', link: '/library/use-cases' },
            { text: '精选提示词模板（15+）', link: '/library/prompts' },
            { text: '常见问题 FAQ', link: '/library/faq' }
          ]
        }
      ]
    },
    outline: {
      level: [2, 3],
      label: '本页目录'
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
            buttonAriaLabel: '搜索文档'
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
