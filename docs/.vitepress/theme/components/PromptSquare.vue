<script setup lang="ts">
import { computed, ref } from 'vue'

export interface PromptItem {
  title: string
  category: string
  scene: string
  prompt: string
}

const props = defineProps<{
  items: PromptItem[]
}>()

const categories = computed(() => {
  const seen = new Set<string>()
  for (const item of props.items) {
    seen.add(item.category)
  }
  return ['全部', ...Array.from(seen)]
})

const selectedCategory = ref('全部')
const keyword = ref('')
const copiedTitle = ref('')

const filteredItems = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return props.items.filter((item) => {
    if (selectedCategory.value !== '全部' && item.category !== selectedCategory.value) {
      return false
    }
    if (q) {
      const hay = `${item.title} ${item.category} ${item.scene} ${item.prompt}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

async function copyPrompt(item: PromptItem) {
  try {
    await navigator.clipboard.writeText(item.prompt)
    copiedTitle.value = item.title
    setTimeout(() => {
      if (copiedTitle.value === item.title) copiedTitle.value = ''
    }, 1800)
  } catch {
    copiedTitle.value = ''
  }
}
</script>

<template>
  <div>
    <div class="tools-toolbar">
      <div class="tools-search-row">
        <input
          v-model="keyword"
          class="tools-search-input"
          type="search"
          placeholder="搜索提示词名称、场景或关键词（如：核查、去AI味、Excel、数学）"
        />
        <span class="tools-count">共筛选出 {{ filteredItems.length }} 个模板</span>
      </div>
      <div class="tools-filter-row">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="filter-pill"
          :class="{ active: selectedCategory === cat }"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <div v-if="filteredItems.length === 0" style="padding: 32px 0; text-align: center; color: var(--vp-c-text-2);">
      没有找到匹配的提示词，可以清除筛选或更换关键词再试试。
    </div>

    <div class="prompt-grid">
      <div v-for="item in filteredItems" :key="item.title" class="prompt-card">
        <div>
          <div class="prompt-card-head">
            <span class="prompt-cat">{{ item.category }}</span>
            <button type="button" class="prompt-copy-btn" @click="copyPrompt(item)">
              {{ copiedTitle === item.title ? '已复制 ✓' : '复制提示词' }}
            </button>
          </div>
          <h3 class="prompt-card-title">{{ item.title }}</h3>
          <p class="prompt-card-scene">{{ item.scene }}</p>
        </div>
        <pre class="prompt-card-body">{{ item.prompt }}</pre>
      </div>
    </div>
  </div>
</template>
