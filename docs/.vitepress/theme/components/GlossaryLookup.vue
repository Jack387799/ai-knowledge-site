<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { findTerms, glossary, normalize } from '../../../data/glossary'

// VitePress can update a hash with pushState without triggering CSS :target.
const { hash } = useData()
function revealTerm() {
  document.querySelector('.vp-doc tr.current-term')?.classList.remove('current-term')
  if (!hash.value.startsWith('#term-')) return
  const row = document.getElementById(hash.value.slice(1))?.closest('tr')
  if (!row) return
  row.classList.add('current-term')
  const table = row.closest('table')
  if (table) table.scrollLeft = 0
}
onMounted(revealTerm)
watch(hash, revealTerm, { flush: 'post' })

const query = ref('')
const matches = computed(() => normalize(query.value)
  ? findTerms(query.value)
  : glossary.filter(item => ['term-llm', 'term-token', 'term-rag', 'term-mcp'].some(id => item.link.endsWith('#' + id))))
</script>

<template>
  <div class="glossary-lookup">
    <input type="search" v-model="query" placeholder="查名词，例如「上下文」或 RAG" aria-label="按中文或英文查名词" />
    <nav aria-label="定位到词条">
      <a v-for="item in matches" :key="item.link" :href="item.link">{{ item.text }}</a>
      <span v-if="!matches.length" role="status">词典还没收录这个词。可以试试顶部的全站搜索。</span>
    </nav>
  </div>
</template>

<style scoped>
input { display: block; width: 100%; padding: 10px 14px; font-size: 16px; border-radius: 8px; background: var(--xp-surface); border: 1px solid var(--xp-border); }
input:focus-visible { outline: 2px solid var(--xp-brand); }
input::placeholder { color: var(--xp-text-3); }
nav { display: flex; flex-wrap: wrap; gap: 0 18px; margin-top: 6px; }
nav a, nav span { display: inline-flex; align-items: center; min-height: 40px; font-size: 14px; min-width: 40px; }
:global(.vp-doc .xp-table tr.current-term td) { background: var(--xp-brand-soft); }
</style>
