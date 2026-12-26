import { defineConfig } from 'vitepress'
import { collections, roadmap, siteLinks } from '../data/knowledge'

// A topic title opens its guide. The adjacent caret reveals individual pages.
const sidebar = [
  { text: '知识库总览', link: '/kb/' },
  { text: roadmap.text, link: roadmap.link },
  ...collections.map((group, index) => ({
    text: group.id === 'explore' ? group.title : '0' + (index + 1) + ' ' + group.title,
    collapsed: index >= 2,
    items: [
      ...group.topics.map(topic => ({
        text: topic.title,
        link: topic.link,
        collapsed: true,
        items: topic.items.map(({ text, link }) => ({ text, link }))
      })),
      ...(group.id === 'explore' ? siteLinks.map(({ text, link }) => ({ text, link })) : [])
    ]
  }))
]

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
      // Retain legacy fragment IDs without announcing Markdown attributes.
      const renderLink = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, i, options, env, renderer) => {
        const token = tokens[i]
        const label = token.attrGet('aria-label')
        if (token.attrGet('class') === 'header-anchor' && label) {
          token.attrSet('aria-label', label.replace(/ \{#[^}]+\}/, ''))
        }
        return renderLink ? renderLink(tokens, i, options, env, renderer) : renderer.renderToken(tokens, i, options)
      }
      md.renderer.rules.table_open = () => '<div class="xp-table"><table>'
      md.renderer.rules.table_close = () => '</table></div>\n'
    }
  },
  cleanUrls: true,
  transformPageData(page) {
    // ReadingPager follows the selected path or topic, never the flat sidebar.
    page.frontmatter.prev ??= false
    page.frontmatter.next ??= false
    if (!/^(kb|agent|edu|prompts|resources)\//.test(page.relativePath)) {
      page.frontmatter.sidebar ??= false
    }
  },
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
    sidebar,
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
    sidebarMenuLabel: '目录',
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
