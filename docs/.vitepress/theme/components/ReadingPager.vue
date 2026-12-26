<script setup lang="ts">
import { computed } from 'vue'
import { useReadingContext } from '../lib/readingContext'

const { url, topic, path } = useReadingContext()
const pager = computed(() => {
  const route = path.value
  const group = topic.value
  if (!group) return
  if (route) {
    const index = route.items.findIndex(item => item.id === url.value)
    const home = { link: '/kb/roadmap#path-' + route.key, text: route.shortTitle + '路线' }
    const step = (i: number) => {
      const item = route.items[i]
      return item ? { link: item.url, text: item.title } : undefined
    }
    return { home, prev: step(index - 1), next: step(index + 1), task: route.task }
  }
  const home = { link: group.link, text: group.title }
  const index = group.items.findIndex(item => item.link === url.value)
  if (!group.sequential) {
    return index < 0 ? undefined : { home, prev: undefined, next: undefined }
  }
  if (index < 0) {
    return { home: { link: '/kb/#' + group.collection, text: group.groupTitle }, next: group.items[0] }
  }
  return { home, prev: group.items[index - 1], next: group.items[index + 1] }
})
</script>

<template>
  <nav v-if="pager" class="reading-pager" :class="{ single: !pager.prev && !pager.next }" :aria-label="path ? '沿学习路线阅读' : '在专题内阅读'">
    <p v-if="pager.task && !pager.next"><strong>最后试一题</strong>{{ pager.task }}</p>
    <a class="pager-link prev" :href="(pager.prev || pager.home).link">
      <span>← {{ pager.prev ? '上一篇' : path ? '查看路线' : topic?.link === url ? '返回目录' : '专题导读' }}</span>
      {{ (pager.prev || pager.home).text }}
    </a>
    <a v-if="pager.next" class="pager-link next" :href="pager.next.link">
      <span>{{ path ? '路线下一步' : topic?.link === url ? '开始阅读' : '专题下一篇' }} →</span>
      {{ pager.next.text }}
    </a>
    <a v-else-if="pager.prev" class="pager-link end" :href="pager.home.link">
      <span>{{ path ? '回看路线进度' : '返回专题' }} →</span>
      {{ pager.home.text }}
    </a>
  </nav>
</template>

<style scoped>
.reading-pager { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
p { grid-column: 1 / -1; color: var(--xp-text-2); line-height: 1.8; }
strong { margin-right: .8em; color: var(--xp-text-1); }
.pager-link { display: block; padding: 12px 16px; border: 1px solid var(--xp-border); border-radius: 9px; font-size: 15px; color: var(--xp-brand); font-weight: 600; overflow-wrap: anywhere; }
.single .pager-link { grid-column: 1 / -1; }
.pager-link:hover { border-color: var(--xp-brand); }
.pager-link span { display: block; font-size: 13px; font-weight: 400; color: var(--xp-text-3); }
.next, .end { text-align: right; }
@media (max-width: 560px) {
  .reading-pager { grid-template-columns: minmax(0, 1fr); }
  .pager-link { padding: 10px 12px; }
}
</style>
