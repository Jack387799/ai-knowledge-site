<script setup lang="ts">
import { collections, roadmap, siteLinks } from '../../../data/knowledge'

const icons: Record<string, string> = {
  basics: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  concepts: 'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
  models: 'M7 3v18M17 3v18M3 9h8M13 15h8M5 7h4v4H5zM15 13h4v4h-4z',
  prompts: 'M6 4h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H9l-5 4v-5a3 3 0 0 1-1-2V7a3 3 0 0 1 3-3ZM7 9h10M7 13h6',
  office: 'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 13v2',
  creation: 'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M15 8h1',
  coding: 'm7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  editors: 'M2 4h20v16H2zM6 9l3 3-3 3M13 15h5',
  agents: 'M3 7h18v13H3zM12 7V3M10 3h4M8 12v2M16 12v2M10 17h4',
  automation: 'M9 3H3v6h6zM21 15h-6v6h6zM9 6h6a3 3 0 0 1 3 3v6M15 18H9a3 3 0 0 1-3-3V9',
  study: 'M3 4h13a4 4 0 0 1 4 4v12H7a4 4 0 0 1-4-4zM3 16a4 4 0 0 1 4-4h13M8 8h7',
  education: 'm2 9 10-5 10 5-10 5L2 9ZM6 11v6q6 5 12 0v-6M22 9v7',
  deployment: 'M8 19H6A4 4 0 0 1 5 11a7 7 0 0 1 14-1 4.5 4.5 0 0 1-1 9h-2M12 21V11m-4 4 4-4 4 4',
  projects: 'M3 5h7l2 3h9v12H3zM3 11h18',
  product: 'M3 19V5M3 19h18M7 15l5-5 3 2 6-7M16 5h5v5',
  resources: 'M4 3h5v18H4zM9 5h5v16H9zM14 6l4-1 4 15-4 1z',
  faq: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.3c-1.6 1-2 1.5-2 2.7M12 17h.01'
}
</script>

<template>
  <div class="overview">
    <p class="intro">点专题看导读，点篇名直接读正文。</p>
    <nav class="featured" aria-label="常用入口">
      <a :href="roadmap.link">选学习路线 <span aria-hidden="true">→</span></a>
      <a href="/kb/glossary">查 AI 名词</a>
      <a href="/kb/topics/projects">找实战项目</a>
      <a href="/prompts/awesome-repos">开源资料</a>
    </nav>
    <nav class="jump" aria-label="按学习方向直达">
      <a v-for="group in collections" :key="group.id" :href="'#' + group.id">{{ group.title }}</a>
    </nav>
    <section v-for="group in collections" :key="group.id" :class="group.id">
      <h2 :id="group.id" tabindex="-1">{{ group.title }}<a class="header-anchor" :href="'#' + group.id" :aria-label="'定位到' + group.title" /></h2>
      <div v-for="topic in group.topics" :key="topic.slug" class="topic">
        <a :href="topic.link" class="topic-link">
          <span class="symbol" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path :d="icons[topic.slug]" /></svg>
          </span>
          <span class="name">{{ topic.title }}</span>
          <span class="more">{{ topic.slug === 'projects' ? '10 个项目' : topic.items.length + ' 项' }} <span aria-hidden="true">→</span></span>
        </a>
        <div class="entries">
          <a v-for="item in topic.items" :key="item.link" :href="item.link">{{ item.text }}</a>
        </div>
      </div>
      <div v-if="group.id === 'explore'" class="entries site-info">
        <a v-for="item in siteLinks" :key="item.link" :href="item.link">{{ item.text }}</a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.overview { --accent: var(--xp-brand); --wash: var(--xp-brand-soft); }
.overview .intro { margin: 12px 0 16px; color: var(--xp-text-2); font-size: 16px; }
.overview a { text-decoration: none; font-weight: 500; }
.overview nav { display: flex; align-items: center; gap: 8px 24px; flex-wrap: wrap; }
.overview nav a { display: inline-flex; align-items: center; min-height: 42px; font-size: 15px; font-weight: 600; }
.overview .featured a:first-child { background: var(--xp-brand); color: var(--xp-brand-ink); padding: 0 16px; gap: 12px; border-radius: 8px; }
.overview .jump { display: none; }
.overview .featured a:first-child:hover { background: var(--xp-brand-dark); }
.overview h2 { border: none; padding: 0 0 14px; margin: 42px 0 0; font-size: 23px; border-bottom: 2px solid var(--xp-text-1); }
.topic { padding: 19px 0 16px; border-bottom: 1px solid var(--xp-border); }
.topic-link { display: flex; align-items: center; color: var(--xp-text-1); gap: 14px; min-height: 42px; }
.symbol { display: grid; place-items: center; background: var(--wash); border-radius: 10px; width: 40px; height: 40px; color: var(--accent); flex-shrink: 0; }
.symbol svg { width: 23px; height: 23px; }
.name { font-size: 18px; font-weight: 650; }
.more { margin-left: auto; font-size: 13px; white-space: nowrap; color: var(--xp-text-3); }
.more span { font-size: 18px; margin-left: 6px; color: var(--accent); }
.entries { margin: 1px 0 0 54px; display: flex; flex-wrap: wrap; gap: 0 20px; }
.entries a { font-size: 14px; color: var(--xp-text-2); min-height: 34px; display: inline-flex; align-items: center; }
.entries a:hover, nav a:not(:first-child):hover { color: var(--xp-brand); text-decoration: underline; text-underline-offset: 4px; }
.topic-link:hover .name { color: var(--accent); }
.site-info { margin: 12px 0; }
.practice, .education { --accent: var(--xp-teal); --wash: var(--xp-teal-soft); }
.build { --accent: var(--xp-amber); --wash: var(--xp-amber-soft); }
@media (max-width: 760px) {
  .overview nav { gap: 6px 10px; }
  .overview nav a { font-size: 14px; }
  .overview .featured a:first-child { padding: 0 10px; gap: 4px; }
  .overview .jump { margin-top: 22px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 14px; }
  .jump a { justify-content: space-between; border-bottom: 1px solid var(--xp-border); color: var(--xp-text-2); }
  .jump a::after { content: '↓'; color: var(--xp-brand); }
  .overview h2 { margin-top: 32px; font-size: 21px; }
  .topic { padding: 13px 0 9px; }
  .name { font-size: 16px; }
  .symbol { width: 34px; height: 34px; }
  .symbol svg { width: 20px; }
  .topic-link { gap: 10px; }
  .entries { margin: 4px 0 0; gap: 0 18px; }
  .entries a { min-height: 40px; }
}
@media (max-width: 382px) {
  .overview .featured { display: grid; grid-template-columns: 1fr 1fr; }
  .featured a { justify-content: center; }
}
</style>
