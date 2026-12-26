<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { topics } from '../../../data/knowledge'

const { page } = useData()
const url = computed(() => '/' + page.value.relativePath.replace(/\/index\.md$/, '/').replace(/\.md$/, ''))
// Keep the controls in the first mobile viewport on interactive pages.
const standalone = ['/edu/math-lab', '/edu/study-planner', '/prompts/square']
const current = computed(() => topics.find(t => t.link === url.value || t.items.some(item => item.link === url.value)))
</script>

<template>
  <nav v-if="current && !standalone.includes(url)" aria-label="当前位置" class="topic-trail">
    <a href="/kb/">知识库</a><span aria-hidden="true">/</span>
    <span v-if="url === current.link" aria-current="page">专题 {{ current.number }}</span>
    <a v-else :href="current.link">{{ current.title }}</a>
  </nav>
</template>

<style scoped>
.topic-trail { display: flex; align-items: center; gap: 10px; margin: -12px 0 12px; font-size: 14px; color: var(--xp-text-3); }
.topic-trail a { display: inline-flex; align-items: center; min-height: 40px; color: var(--xp-brand); }
.topic-trail a:hover { text-decoration: underline; }
@media (max-width: 767px) { .topic-trail { margin-bottom: 6px; } }
</style>
