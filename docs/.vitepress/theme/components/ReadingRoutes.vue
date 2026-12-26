<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { LEARNING_PATHS } from '../lib/learningPaths'
import { readLocalProgress, useSession } from '../lib/api'

const { user, cloudProgress, authLoaded } = useSession()
const localProgress = ref<ReturnType<typeof readLocalProgress>>({})
onMounted(() => { localProgress.value = readLocalProgress() })
const routes = computed(() => {
  const progress = user.value ? cloudProgress.value : localProgress.value
  return LEARNING_PATHS.map(path => {
    const items = path.items.map(item => ({ ...item, status: progress[item.id]?.status }))
    const done = items.filter(item => item.status === 'completed').length
    const index = items.findIndex(item => item.status !== 'completed')
    const next = items[index]
    const action = !next ? '重新阅读' : next.status === 'review' ? '复习' : done || next.status === 'in_progress' ? '继续' : '开始'
    return { ...path, items, done, start: next || items[0], step: Math.max(0, index) + 1, action }
  })
})

// Preserve incoming links to the original four stages.
const previousAnchors: Record<string, string> = {
  basics: '阶段-1-建立认知-第-1-天',
  tools: '阶段-2-选定主力工具-第-2-天',
  prompts: '阶段-3-掌握提问与工作流-第-3-4-天',
  coding: '阶段-4-场景提效-第-5-天起'
}
</script>

<template>
  <nav aria-label="按目标选路线" class="route-picker">
    <a v-for="path in routes" :key="path.key" :href="'#path-' + path.key">{{ path.shortTitle }}</a>
  </nav>
  <section v-for="path in routes" :key="path.key" :id="previousAnchors[path.key] || path.key" class="xp-reading-route">
    <h2 :id="'path-' + path.key" tabindex="-1">{{ path.title }}<a class="header-anchor" :href="'#path-' + path.key" :aria-label="'定位到' + path.title" /></h2>
    <p>{{ path.goal }}</p>
    <div class="resume">
      <a :href="path.start.url">{{ path.action }}第 {{ path.step }} 步 →</a>
      <span v-if="authLoaded">已完成 {{ path.done }}/{{ path.items.length }}</span>
    </div>
    <ol>
      <li v-for="item in path.items" :key="item.id">
        <a :href="item.url">{{ item.title }}
          <span v-if="item.status === 'completed'">✓ 已完成</span>
          <span v-else-if="item.status === 'review'">待复习</span>
          <span v-else-if="item.status === 'in_progress'">学习中</span>
        </a>
      </li>
    </ol>
    <p class="task"><strong>动手检查</strong>{{ path.task }}</p>
  </section>
</template>

<style scoped>
.route-picker { display: grid; grid-template-columns: repeat(6, 1fr); gap: 7px; }
.route-picker a, .resume a { display: inline-flex; align-items: center; justify-content: center; color: var(--xp-brand); font-size: 15px; min-height: 42px; text-decoration: none; background: var(--xp-brand-soft); border-radius: 8px; }
.route-picker a:hover, .resume a:hover { text-decoration: underline; }
.xp-reading-route h2 { margin-top: 32px; }
.resume { display: flex; align-items: center; gap: 16px; }
.resume a { padding: 0 16px; background: var(--xp-brand); color: var(--xp-brand-ink); }
.xp-reading-route span { font-size: 14px; color: var(--xp-text-3); font-weight: 400; white-space: nowrap; }
.xp-reading-route ol { margin: 14px 0 20px; }
.xp-reading-route li { border-bottom: 1px solid var(--xp-border); margin: 0; }
.xp-reading-route li a { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; width: 100%; text-decoration: none; color: var(--xp-text-1); font-size: 15px; font-weight: 500; }
.xp-reading-route li a:hover { color: var(--xp-brand); }
.xp-reading-route .task { font-size: 15px; color: var(--xp-text-2); }
.task strong { margin-right: 10px; color: var(--xp-brand); }
@media (max-width: 560px) {
  .route-picker { grid-template-columns: repeat(3, 1fr); }
}
</style>
