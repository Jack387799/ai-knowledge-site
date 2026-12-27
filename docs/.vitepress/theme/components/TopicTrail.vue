<script setup lang="ts">
import { useReadingContext } from '../lib/readingContext'

const { url, topic, path } = useReadingContext()
// Keep the controls in the first mobile viewport on interactive pages.
const standalone = ['/edu/math-lab', '/edu/study-planner', '/prompts/square']
</script>

<template>
  <nav v-if="path" aria-label="当前学习路线" class="topic-trail">
    <a :href="'/kb/roadmap#path-' + path.key">{{ path.shortTitle }}路线</a>
    <span aria-hidden="true">/</span>
    <span>第 {{ path.items.findIndex(item => item.id === url) + 1 }} 步，共 {{ path.items.length }} 步</span>
  </nav>
  <nav v-else-if="topic && !standalone.includes(url)" aria-label="当前位置" class="topic-trail">
    <a href="/kb/">知识库</a><span aria-hidden="true">/</span>
    <a v-if="url === topic.link" :href="'/kb/#' + topic.collection">{{ topic.groupTitle }}</a>
    <a v-else :href="topic.link">{{ topic.title }}</a>
  </nav>
</template>

<style scoped>
.topic-trail { display: flex; align-items: center; gap: 10px; margin: -12px 0 12px; font-size: 14px; color: var(--xp-text-3); }
.topic-trail a { display: inline-flex; align-items: center; min-height: 40px; color: var(--xp-brand); }
.topic-trail a:hover { text-decoration: underline; }
@media (max-width: 767px) { .topic-trail { margin-bottom: 6px; } }
</style>
