import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'XP Studio AI 知识库',
  description: '分区分模块的 AI 科普知识库、实用提示词与精选工具导航站',
  lastUpdated: true,
  cleanUrls: true,
  sitemap: {
    hostname: 'https://xpstudioai.bond'
  },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#2563eb' }],
    ['meta', { name: 'keywords', content: 'AI知识库,AI科普,AI提示词,MCP,Agent,AI工具导航' }]
  ],
  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'XP Studio AI 知识库',
    nav: [
      { text: '首页', link: '/' },
      { text: 'AI 工具', link: '/tools/' },
      { text: 'AI 知识库', link: '/kb/' },
      { text: 'AI 提示词', link: '/prompts/' },
      { text: 'MCP & Agent', link: '/agent/' },
      { text: '学习资源', link: '/resources/' }
    ],
    sidebar: {
      '/kb/': [
        {
          text: '入门起步',
          collapsed: false,
          items: [
            { text: '00 AI 知识库简介', link: '/kb/' },
            { text: '01 快速上手第一个作品', link: '/kb/02-quick-start' },
            { text: '02 零基础 AI 学习路线', link: '/kb/roadmap' }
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
            { text: '23 AI 图像与视频描述词公式', link: '/kb/image-video-guide' }
          ]
        },
        {
          text: '30 提问技巧与方法论',
          collapsed: false,
          items: [
            { text: '31 普通人用好 AI 的 5 步工作法', link: '/kb/04-ai-workflow' }
          ]
        },
        {
          text: '40 AI 编程与建站实战',
          collapsed: false,
          items: [
            { text: '41 AI 编程基础与工具横向对比', link: '/kb/03-coding-tools' },
            { text: '42 工具安装、配置与入门教程', link: '/kb/coding-setup' },
            { text: '43 Vibe Coding 实战与 Prompt', link: '/kb/coding-vibe-workflow' },
            { text: '44 进阶：四层验证与契约/MCP', link: '/kb/coding-advanced' },
            { text: '45 网站开发与公网部署实战', link: '/kb/coding-deploy' },
            { text: '46 典型项目实战与问题排查', link: '/kb/coding-projects-faq' }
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
            { text: '02 什么是 MCP（USB-C 接口）？', link: '/agent/mcp' },
            { text: '03 什么是 Agent Skills？', link: '/agent/skills' },
            { text: '04 开源个人助手 OpenClaw 科普', link: '/agent/openclaw' }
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
            { text: '关于本站', link: '/resources/about' }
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
