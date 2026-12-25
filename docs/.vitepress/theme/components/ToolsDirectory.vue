<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ToolItem } from '../../data/tools'

const props = defineProps<{
  tools: ToolItem[]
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
const expandedName = ref<string | null>(null)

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
      const hay = `${item.name} ${item.company} ${item.desc} ${item.category} ${item.audience} ${item.useCase}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

const groupedTools = computed(() => {
  const groups: { category: string; items: ToolItem[] }[] = []
  const map = new Map<string, ToolItem[]>()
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

function priceClass(price: ToolItem['price']) {
  if (price === '免费') return 'free'
  if (price === '付费') return 'paid'
  return 'freemium'
}

function getInitial(name: string) {
  return name.slice(0, 1).toUpperCase()
}

function toggleDetail(name: string) {
  expandedName.value = expandedName.value === name ? null : name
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
          placeholder="搜索工具名、公司或场景（如：论文、数学、知识库、免费、编程）"
        />
        <span class="tools-count">共收录 {{ tools.length }} 款 · 当前显示 {{ filteredTools.length }} 款</span>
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
      <h2>{{ group.category }}（{{ group.items.length }}）</h2>
      <div class="tool-grid">
        <div
          v-for="item in group.items"
          :key="item.name"
          class="tool-card"
        >
          <div>
            <div class="tool-card-top">
              <div class="tool-avatar" :style="{ background: item.color }">
                {{ getInitial(item.name) }}
              </div>
              <div class="tool-card-title-wrap">
                <span class="tool-card-title">{{ item.name }}</span>
                <span class="tool-company">{{ item.company }}</span>
                <div class="tool-badges">
                  <span class="tool-card-tag" :class="priceClass(item.price)">{{ item.price }}</span>
                  <span class="tool-card-tag" :class="item.direct ? 'direct' : 'net-need'">
                    {{ item.direct ? '国内直连' : '需网络工具' }}
                  </span>
                </div>
              </div>
            </div>
            <p class="tool-card-desc">{{ item.desc }}</p>
            <p class="tool-audience"><strong>适合：</strong>{{ item.audience }}</p>

            <div v-if="expandedName === item.name" class="tool-detail-box">
              <p><strong>价格说明：</strong>{{ item.priceDetail }}</p>
              <p><strong>优缺点：</strong>{{ item.prosAndCons }}</p>
              <p><strong>常见场景：</strong>{{ item.useCase }}</p>
              <p><strong>入门指南：</strong>{{ item.quickStart }}</p>
              <p class="tool-verified">核验日期：{{ item.verifiedAt }}</p>
            </div>
          </div>

          <div class="tool-card-footer">
            <button type="button" class="tool-detail-btn" @click="toggleDetail(item.name)">
              {{ expandedName === item.name ? '收起详情 ↑' : '查看优缺点与入门 ↓' }}
            </button>
            <a :href="item.url" target="_blank" rel="noopener noreferrer" class="tool-visit-link">
              官网入口 ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
