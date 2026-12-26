<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { topics } from '../../../data/knowledge'

const { page } = useData()
const input = ref<HTMLInputElement>()
const query = ref('')
const normalize = (value: string) => value.toLowerCase().replace(/[\s·+、-]/g, '')
const term = computed(() => normalize(query.value))
const matches = computed(() => topics.flatMap(topic => {
  const children = topic.items.filter(item => normalize(item.text + item.detail).includes(term.value))
  const matched = normalize(topic.number + topic.title + topic.intro).includes(term.value)
  if (!matched && !children.length) return []
  return [{ ...topic, items: matched ? topic.items : children }]
}))
// Only move the independently scrolling menu, never the article or a deep link.
async function revealCurrent() {
  await nextTick()
  const sidebar = input.value?.closest('.VPSidebar')
  const active = sidebar?.querySelector('.is-active > .item')
  if (!active || !sidebar) return
  const box = active.getBoundingClientRect()
  const top = sidebar.getBoundingClientRect().top + parseFloat(getComputedStyle(sidebar).paddingTop)
  if (box.top < top || box.bottom > sidebar.getBoundingClientRect().bottom) {
    sidebar.scrollTop += box.top - top - 100
  }
}
onMounted(revealCurrent)
watch(() => page.value.relativePath, () => {
  query.value = ''
  revealCurrent()
})
function onSelect(event: MouseEvent) {
  if (event.target instanceof HTMLAnchorElement && !event.metaKey && !event.ctrlKey) query.value = ''
}
function clear() {
  query.value = ''
  input.value?.focus()
}
</script>

<template>
  <div class="catalog-search" :class="{ filtering: term }" @click="onSelect">
    <div class="filter-box">
      <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M15 15l6 6" /></svg>
      <input ref="input" v-model="query" aria-label="筛选知识库目录" placeholder="筛选专题或文章" autocomplete="off" @keydown.esc="clear" />
      <button v-if="query" type="button" aria-label="清空目录筛选" @click="clear">×</button>
    </div>
    <div v-if="term" class="results">
      <span role="status">{{ matches.length ? '匹配 ' + matches.length + ' 个专题' : '没有匹配项，试试「模型」或「备课」。' }}</span>
      <section v-for="topic in matches" :key="topic.slug">
        <a :href="topic.link">{{ topic.title }}</a>
        <a v-for="item in topic.items" :key="item.link" :href="item.link">{{ item.text }}</a>
      </section>
    </div>
  </div>
</template>

<style scoped>
.catalog-search { padding: 16px 0 4px; }
.filter-box { display: flex; align-items: center; gap: 8px; padding-left: 10px; border: 1px solid var(--xp-border); background: var(--xp-surface); color: var(--xp-text-3); border-radius: 8px; }
.filter-box:focus-within { outline: 2px solid var(--xp-brand); outline-offset: 1px; }
.filter-box input { flex: 1; width: 0; min-height: 40px; font-size: 14px; color: var(--xp-text-1); outline: none; }
.filter-box input::placeholder { color: var(--xp-text-3); }
.filter-box button { width: 40px; min-height: 40px; font-size: 21px; }
.results { font-size: 14px; }
.results span { display: block; margin-top: 14px; color: var(--xp-text-3); }
.results section { margin-top: 12px; }
.results a { display: flex; align-items: center; min-height: 40px; line-height: 1.5; }
.results a:first-child { color: var(--xp-brand); font-weight: 650; }
.results a:hover { text-decoration: underline; }
@media (max-width: 959px) { .filter-box input { font-size: 16px; } }
</style>
