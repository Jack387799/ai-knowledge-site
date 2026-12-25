<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { PromptItem } from '../../data/prompts'

const props = defineProps<{
  items: PromptItem[]
}>()

const STORAGE_KEY = 'xp_studio_favorite_prompts_v1'

const categories = computed(() => {
  const seen = new Set<string>()
  for (const item of props.items) {
    seen.add(item.category)
  }
  return ['全部', ...Array.from(seen)]
})

const selectedCategory = ref('全部')
const onlyFavorites = ref(false)
const keyword = ref('')
const copiedId = ref('')
const expandedIds = ref<Set<string>>(new Set())
const detailIds = ref<Set<string>>(new Set())
const favoriteIds = ref<Set<string>>(new Set())

onMounted(() => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        favoriteIds.value = new Set(parsed)
      }
    }
  } catch {
    favoriteIds.value = new Set()
  }
})

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(favoriteIds.value)))
  } catch {
    // Ignore storage quota errors
  }
}

function toggleFavorite(id: string) {
  const next = new Set(favoriteIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  favoriteIds.value = next
  saveFavorites()
}

function toggleExpand(id: string) {
  const next = new Set(expandedIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  expandedIds.value = next
}

function toggleDetail(id: string) {
  const next = new Set(detailIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  detailIds.value = next
}

const filteredItems = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return props.items.filter((item) => {
    if (selectedCategory.value !== '全部' && item.category !== selectedCategory.value) {
      return false
    }
    if (onlyFavorites.value && !favoriteIds.value.has(item.id)) {
      return false
    }
    if (q) {
      const hay = `${item.title} ${item.category} ${item.desc} ${item.audience} ${item.model} ${item.prompt} ${item.source}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
})

async function copyPrompt(item: PromptItem) {
  try {
    await navigator.clipboard.writeText(item.prompt)
    copiedId.value = item.id
    setTimeout(() => {
      if (copiedId.value === item.id) copiedId.value = ''
    }, 2000)
  } catch {
    copiedId.value = ''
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
          placeholder="搜索提示词名称、场景、适用模型或关键词（如：高数、去AI味、Excel、MCP）"
        />
        <span class="tools-count">
          共收录 {{ items.length }} 条 · 当前显示 {{ filteredItems.length }} 条 · 已收藏 {{ favoriteIds.size }} 条
        </span>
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
          :class="{ active: onlyFavorites }"
          @click="onlyFavorites = !onlyFavorites"
        >
          ★ 我的收藏（{{ favoriteIds.size }}）
        </button>
      </div>
    </div>

    <div v-if="copiedId" class="prompt-toast" role="status">
      已成功复制提示词到剪贴板，可直接粘贴使用！
    </div>

    <div v-if="filteredItems.length === 0" style="padding: 32px 0; text-align: center; color: var(--vp-c-text-2);">
      没有找到匹配的提示词，可以清除筛选或取消“我的收藏”再试试。
    </div>

    <div class="prompt-grid">
      <div v-for="item in filteredItems" :key="item.id" class="prompt-card">
        <div>
          <div class="prompt-card-head">
            <div class="prompt-meta-left">
              <span class="prompt-cat">{{ item.category }}</span>
              <span class="prompt-license">{{ item.license }}</span>
            </div>
            <div class="prompt-actions">
              <button
                type="button"
                class="prompt-fav-btn"
                :class="{ active: favoriteIds.has(item.id) }"
                :title="favoriteIds.has(item.id) ? '取消收藏' : '收藏到本机'"
                @click="toggleFavorite(item.id)"
              >
                {{ favoriteIds.has(item.id) ? '★' : '☆' }}
              </button>
              <button type="button" class="prompt-copy-btn" @click="copyPrompt(item)">
                {{ copiedId === item.id ? '已复制 ✓' : '复制提示词' }}
              </button>
            </div>
          </div>

          <h3 class="prompt-card-title">{{ item.title }}</h3>
          <p class="prompt-card-scene">{{ item.desc }}</p>
          <p class="prompt-card-sub"><strong>适用：</strong>{{ item.audience }} · <strong>模型：</strong>{{ item.model }}</p>

          <pre class="prompt-card-body" :class="{ expanded: expandedIds.has(item.id) }">{{ item.prompt }}</pre>

          <div class="prompt-card-links">
            <button
              v-if="item.prompt.length > 130"
              type="button"
              class="prompt-text-btn"
              @click="toggleExpand(item.id)"
            >
              {{ expandedIds.has(item.id) ? '收起全文 ↑' : '展开全文 ↓' }}
            </button>
            <button type="button" class="prompt-text-btn" @click="toggleDetail(item.id)">
              {{ detailIds.has(item.id) ? '收起参数与示例 ↑' : '查看参数、示例与来源 ↓' }}
            </button>
          </div>

          <div v-if="detailIds.has(item.id)" class="prompt-detail-box">
            <p><strong>参数填写：</strong>{{ item.params }}</p>
            <p><strong>使用示例：</strong>{{ item.example }}</p>
            <p><strong>来源说明：</strong>{{ item.source }}</p>
            <p><strong>授权状态：</strong>{{ item.license }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
