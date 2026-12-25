<script setup lang="ts">
import { computed, ref } from 'vue'

export interface DirectoryTool {
  name: string
  category: string
  desc: string
  url: string
  price: '免费' | '免费+付费' | '付费'
  direct?: boolean
  color: string
}

const props = defineProps<{
  tools: DirectoryTool[]
}>()

const categories = computed(() => {
  const seen = new Set<string>()
  for (const item of props.tools) {
    seen.add(item.category)
  }
  return ['全部', ...Array.from(seen)]
})

const selectedCategory = ref('全部')
const onlyFree = ref(false)
const onlyDirect = ref(false)
const keyword = ref('')

const filteredTools = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return props.tools.filter((item) => {
    if (selectedCategory.value !== '全部' && item.category !== selectedCategory.value) {
      return false
    }
    if (onlyFree.value && item.price === '付费') {
      return false
    }
    if (onlyDirect.value && !item.direct) {
      return false
    }
    if (q) {
      const hay = `${item.name} ${item.desc} ${item.category}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const groupedTools = computed(() => {
  const groups: { category: string; items: DirectoryTool[] }[] = []
  const map = new Map<string, DirectoryTool[]>()
  for (const item of filteredTools.value) {
    let list = map.get(item.category)
    if (!list) {
      list = []
      map.set(item.category, list)
      groups.push({ category: item.category, items: list })
    }
    list.push(item)
  }
  return groups
})

function priceClass(price: DirectoryTool['price']) {
  if (price === '免费') return 'free'
  if (price === '付费') return 'paid'
  return 'freemium'
}

function getInitial(name: string) {
  return name.slice(0, 1).toUpperCase()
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
          placeholder="搜索工具名称或用途（如：写作、视频、免费、编程）"
        />
        <span class="tools-count">共显示 {{ filteredTools.length }} 个工具</span>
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
        <button
          type="button"
          class="filter-pill"
          :class="{ active: onlyFree }"
          @click="onlyFree = !onlyFree"
        >
          含免费额度
        </button>
        <button
          type="button"
          class="filter-pill"
          :class="{ active: onlyDirect }"
          @click="onlyDirect = !onlyDirect"
        >
          国内直连
        </button>
      </div>
    </div>

    <div v-if="groupedTools.length === 0" style="padding: 32px 0; text-align: center; color: var(--vp-c-text-2);">
      没有找到匹配的工具，可以清除筛选条件再试试。
    </div>

    <section v-for="group in groupedTools" :key="group.category">
      <h2>{{ group.category }}</h2>
      <div class="tool-grid">
        <a
          v-for="item in group.items"
          :key="item.name"
          class="tool-card"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <div class="tool-card-top">
              <div class="tool-avatar" :style="{ background: item.color }">
                {{ getInitial(item.name) }}
              </div>
              <div class="tool-card-title-wrap">
                <span class="tool-card-title">{{ item.name }}</span>
                <div class="tool-badges">
                  <span class="tool-card-tag" :class="priceClass(item.price)">{{ item.price }}</span>
                  <span v-if="item.direct" class="tool-card-tag direct">国内直连</span>
                </div>
              </div>
            </div>
            <p class="tool-card-desc">{{ item.desc }}</p>
          </div>
          <div class="tool-card-footer">
            <span>访问官网</span>
            <span>↗</span>
          </div>
        </a>
      </div>
    </section>
  </div>
</template>
