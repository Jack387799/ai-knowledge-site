<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { PromptItem } from '../../../data/prompts'
import { apiRequest, useSession, LOCAL_FAVORITE_PROMPTS_KEY as STORAGE_KEY } from '../lib/api'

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
const onlyFavorites = ref(false)
const keyword = ref('')
const copiedId = ref('')
const toastText = ref('')
const storageBlocked = ref(false)
const localIds = ref<Set<string>>(new Set())
const { user, authLoaded, cloudFavorites, refreshCloudFavorites } = useSession()
const syncing = ref('')
const favoriteIds = computed(() => user.value
  ? new Set(cloudFavorites.value.filter(f => f.resource_type === 'prompt').map(f => f.resource_id))
  : localIds.value)
const preview = ref<HTMLElement>()
const manual = ref<HTMLTextAreaElement>()

// Drawer state
const activePrompt = ref<PromptItem | null>(null)
const closeBtnRef = ref<HTMLButtonElement | null>(null)
const manualSelectPrompt = ref(false)
const paramValues = ref<Record<string, string>>({})
let lastTriggerEl: HTMLElement | null = null

const hasFilters = computed(
  () =>
    selectedCategory.value !== '全部' ||
    onlyFavorites.value ||
    keyword.value.trim().length > 0
)

function clearFilters() {
  selectedCategory.value = '全部'
  onlyFavorites.value = false
  keyword.value = ''
}

function showToast(msg: string) {
  toastText.value = msg
  setTimeout(() => {
    if (toastText.value === msg) toastText.value = ''
  }, 2000)
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  const targetId = new URLSearchParams(window.location.search).get('prompt')
  if (targetId) {
    const found = props.items.find((p) => p.id === targetId)
    if (found) {
      activePrompt.value = found
      nextTick(() => closeBtnRef.value?.focus())
    }
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        localIds.value = new Set(parsed)
      }
    }
  } catch {
    storageBlocked.value = true
    localIds.value = new Set()
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(localIds.value)))
    storageBlocked.value = false
  } catch {
    storageBlocked.value = true
    showToast('当前浏览器限制了本地存储，刷新后收藏可能无法保留')
  }
}

async function toggleFavorite(id: string) {
  if (syncing.value || !authLoaded.value) return
  const removing = favoriteIds.value.has(id)
  if (user.value) {
    const item = props.items.find(p => p.id === id)
    if (!item) return
    syncing.value = id
    try {
      const res = removing
        ? await apiRequest(`/api/favorites/${encodeURIComponent(id)}?type=prompt`, { method: 'DELETE' })
        : await apiRequest('/api/favorites', {
          method: 'POST',
          body: JSON.stringify({
            resourceType: 'prompt', resourceId: id, title: item.title,
            url: `/prompts/square?prompt=${encodeURIComponent(id)}`
          })
        })
      if (!res.ok) return showToast(res.message)
      await refreshCloudFavorites()
      if (favoriteIds.value.has(id) === removing) return showToast('已提交，暂时无法确认收藏状态，请刷新')
      showToast(removing ? '已取消云端收藏' : '已同步收藏到云端')
    } finally {
      syncing.value = ''
    }
    return
  }
  if (removing) localIds.value.delete(id)
  else localIds.value.add(id)
  showToast(removing ? '已取消本机收藏' : '已收藏到本机')
  saveFavorites()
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

// Extract unique 【placeholder】 tokens from activePrompt
const detectedPlaceholders = computed(() => {
  if (!activePrompt.value) return []
  const matches = activePrompt.value.prompt.match(/【[^】]+】/g) || []
  return Array.from(new Set(matches))
})

const renderedPrompt = computed(() => {
  if (!activePrompt.value) return ''
  return activePrompt.value.prompt.replace(/【[^】]+】/g, key => paramValues.value[key]?.trim() || key)
})
const missing = computed(() => detectedPlaceholders.value.filter(key => !paramValues.value[key]?.trim()))

watch(renderedPrompt, () => {
  manualSelectPrompt.value = false
  copiedId.value = ''
})

function showPreview() {
  preview.value?.focus({ preventScroll: true })
  preview.value?.scrollIntoView({ block: 'center' })
}

function resetParams() {
  paramValues.value = {}
}

watch(activePrompt, () => {
  paramValues.value = {}
  manualSelectPrompt.value = false
})

async function openDrawer(item: PromptItem, event: Event) {
  lastTriggerEl = event.currentTarget as HTMLElement
  activePrompt.value = item
  await nextTick()
  closeBtnRef.value?.focus()
}

function closeDrawer() {
  activePrompt.value = null
  nextTick(() => {
    lastTriggerEl?.focus()
    lastTriggerEl = null
  })
}

function onKeydown(e: KeyboardEvent) {
  if (!activePrompt.value) return
  if (e.key === 'Escape') {
    closeDrawer()
    return
  }
  if (e.key === 'Tab') {
    const drawer = document.querySelector('.xp-drawer')
    if (!drawer) return
    const focusables = Array.from(
      drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])')
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

async function copyText(text: string, id: string) {
  try {
    await navigator.clipboard.writeText(text)
    if (activePrompt.value && renderedPrompt.value !== text) return
    manualSelectPrompt.value = false
    copiedId.value = id
    showToast('已成功复制提示词，可直接粘贴使用')
    setTimeout(() => {
      if (copiedId.value === id) copiedId.value = ''
    }, 2000)
  } catch {
    if (!activePrompt.value) {
      const target = props.items.find((p) => p.id === id)
      if (target) {
        activePrompt.value = target
        await nextTick()
      }
    }
    manualSelectPrompt.value = true
    await nextTick()
    manual.value?.focus()
    manual.value?.select()
    showToast('自动复制受限，请手动复制下方文本')
  }
}
</script>

<template>
  <div>
    <div class="xp-toolbar">
      <div class="xp-search-row">
        <input
          v-model="keyword"
          class="xp-search-input"
          type="search"
          aria-label="搜索提示词"
          placeholder="搜索提示词、场景或关键词"
        />
        <span class="xp-count-meta">
          共收录 {{ items.length }} 条 · 当前显示 {{ filteredItems.length }} 条 · 已收藏 {{ favoriteIds.size }} 条
        </span>
      </div>
      <div class="xp-filter-row" role="group" aria-label="提示词分类筛选">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="xp-pill"
          :class="{ active: selectedCategory === cat }"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
        <button
          type="button"
          class="xp-pill"
          :class="{ active: onlyFavorites }"
          @click="onlyFavorites = !onlyFavorites"
        >
          ★ 我的收藏（{{ favoriteIds.size }}）
        </button>
        <button
          v-if="hasFilters"
          type="button"
          class="xp-pill xp-pill-clear"
          @click="clearFilters"
        >
          清空筛选
        </button>
      </div>
    </div>

    <div v-if="storageBlocked" class="xp-warn-banner">
      当前浏览器限制了本地存储，收藏状态仅在本次页面停留期间有效。
    </div>

    <div v-if="toastText" class="xp-toast" role="status">{{ toastText }}</div>

    <div v-if="filteredItems.length === 0" class="xp-empty-state">
      <p style="margin: 0 0 12px; color: var(--xp-text-2);">
        没有找到相关提示词，可以尝试其他关键词或返回全部分类。
      </p>
      <button type="button" class="xp-pill active" @click="clearFilters">返回全部分类</button>
    </div>

    <div class="xp-prompt-grid">
      <article v-for="item in filteredItems" :key="item.id" class="xp-prompt-card">
        <div>
          <div class="xp-prompt-head">
            <span v-if="selectedCategory === '全部'" class="xp-badge freemium">{{ item.category }}</span>
            <span v-else class="xp-prompt-model-hint">{{ item.model }}</span>
            <button
              type="button"
              class="xp-fav-btn"
              :disabled="!!syncing || !authLoaded" :aria-pressed="favoriteIds.has(item.id)"
              :class="{ active: favoriteIds.has(item.id) }"
              :aria-label="favoriteIds.has(item.id) ? `取消收藏 ${item.title}` : `收藏 ${item.title}`"
              @click="toggleFavorite(item.id)"
            >
              {{ syncing === item.id ? '…' : favoriteIds.has(item.id) ? '★' : '☆' }}
            </button>
          </div>
          <h3 class="xp-prompt-title">{{ item.title }}</h3>
          <p class="xp-prompt-desc">{{ item.desc }}</p>
          <div class="xp-prompt-preview-box">
            <p class="xp-prompt-preview">{{ item.prompt }}</p>
          </div>
        </div>

        <div class="xp-prompt-foot">
          <button type="button" class="xp-card-btn" @click="openDrawer(item, $event)">
            查看详情与填空
          </button>
          <button
            type="button"
            class="xp-copy-btn"
            @click="copyText(item.prompt, item.id)"
          >
            {{ copiedId === item.id ? '已复制 ✓' : '一键复制' }}
          </button>
        </div>
      </article>
    </div>

    <!-- 提示词详情与参数填写抽屉 -->
    <div
      v-if="activePrompt"
      class="xp-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="`${activePrompt.title} 提示词详情`"
      @click.self="closeDrawer"
    >
      <div class="xp-drawer">
        <div class="xp-drawer-head">
          <div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 6px;">
              <span class="xp-badge freemium">{{ activePrompt.category }}</span>
              <span class="xp-badge free">{{ activePrompt.license }}</span>
            </div>
            <h3 style="margin: 0; font-size: 20px; color: var(--xp-text-1);">{{ activePrompt.title }}</h3>
          </div>
          <button
            ref="closeBtnRef"
            type="button"
            class="xp-close-btn"
            aria-label="关闭详情"
            @click="closeDrawer"
          >
            ✕
          </button>
        </div>

        <div class="xp-drawer-body">
          <p class="xp-drawer-meta">
            <strong>适用人群：</strong>{{ activePrompt.audience }} ｜ <strong>推荐模型：</strong>{{ activePrompt.model }}
          </p>

          <div v-if="detectedPlaceholders.length > 0" class="xp-param-box">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
              <strong style="font-size: 13.5px;">{{ missing.length ? '待填写 ' + missing.length + ' 项' : '已全部填写' }}</strong>
              <button type="button" class="xp-reset-link" @click="resetParams">恢复原始模板</button>
            </div>
            <div v-for="ph in detectedPlaceholders" :key="ph" class="xp-param-row">
              <label :for="`param-${ph}`">{{ ph }}</label>
              <textarea rows="2"
                :id="`param-${ph}`"
                v-model="paramValues[ph]"
                :placeholder="`输入要替换 ${ph} 的内容`"
              />
            </div>
            <button class="xp-pill" @click="showPreview">预览填写结果 ↓</button>
          </div>

          <div ref="preview" tabindex="-1" class="xp-detail-block">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <h4 style="margin: 0;">完整提示词</h4>
              <button
                type="button"
                class="xp-copy-btn"
                @click="copyText(renderedPrompt, activePrompt.id)"
              >
                {{ copiedId === activePrompt.id ? '已复制 ✓' : '复制当前版本' }}
              </button>
            </div>
            <textarea
              v-if="manualSelectPrompt" ref="manual" aria-label="手动复制提示词"
              readonly
              rows="6"
              class="xp-manual-textarea"
              :value="renderedPrompt"
              @focus="($event.target as HTMLTextAreaElement).select()"
            />
            <pre v-else class="xp-drawer-pre">{{ renderedPrompt }}</pre>
          </div>

          <div class="xp-detail-block">
            <h4>参数填写说明</h4>
            <p>{{ activePrompt.params }}</p>
          </div>
          <div class="xp-detail-block">
            <h4>使用示例</h4>
            <p>{{ activePrompt.example }}</p>
          </div>
          <div class="xp-detail-block">
            <h4>来源与授权说明</h4>
            <p>{{ activePrompt.source }}（{{ activePrompt.license }}）</p>
          </div>
        </div>

        <div class="xp-drawer-foot">
          <button
            type="button"
            class="xp-pill"
            :disabled="!!syncing || !authLoaded" :aria-pressed="favoriteIds.has(activePrompt.id)"
            @click="toggleFavorite(activePrompt.id)"
          >
            {{ syncing === activePrompt.id ? '同步中…' : favoriteIds.has(activePrompt.id) ? '★ 已收藏' : '☆ 收藏模板' }}
          </button>
          <button
            type="button"
            class="xp-pill active"
            @click="copyText(renderedPrompt, activePrompt.id)"
          >
            {{ copiedId === activePrompt.id ? '已复制 ✓' : missing.length ? '复制含占位符的模板' : '复制完整提示词' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-prompt-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
  margin: 18px 0 32px;
}

.xp-prompt-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 18px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  transition: border-color var(--xp-transition), transform var(--xp-transition), box-shadow var(--xp-transition);
  min-width: 0;
}

.xp-prompt-card:hover {
  border-color: var(--xp-brand);
  transform: translateY(-2px);
  box-shadow: var(--xp-shadow-sm);
}

.xp-prompt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}

.xp-fav-btn {
  min-width: 34px;
  min-height: 34px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-3);
  font-size: 16px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.xp-fav-btn.active {
  color: #d97706;
  border-color: rgba(217, 119, 6, 0.45);
  background: rgba(245, 158, 11, 0.12);
}

.xp-prompt-title {
  margin: 0 0 6px !important;
  font-size: 16.5px !important;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-prompt-model-hint {
  font-size: 12px;
  color: var(--xp-text-3);
  font-weight: 500;
}

.xp-prompt-desc {
  margin: 0 0 10px !important;
  font-size: 13.5px !important;
  line-height: 1.55 !important;
  color: var(--xp-text-2);
  min-height: 42px;
  text-wrap: pretty;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.xp-prompt-preview-box {
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--xp-bg);
  border: 1px solid var(--xp-border);
}

.xp-prompt-preview {
  margin: 0 !important;
  font-size: 12.5px !important;
  line-height: 1.6 !important;
  color: var(--xp-text-3);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.xp-prompt-foot {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--xp-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.xp-card-btn {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-1);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
}

.xp-card-btn:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-copy-btn {
  min-height: 36px;
  padding: 0 13px;
  border-radius: 8px;
  border: 1px solid var(--xp-brand);
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.xp-copy-btn:hover {
  background: var(--xp-brand);
  color: #ffffff;
}

.dark .xp-copy-btn:hover {
  color: #0b1120;
}

.xp-drawer-meta {
  margin: 0 0 14px !important;
  font-size: 13px !important;
  color: var(--xp-text-2);
}

.xp-param-box {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  margin-bottom: 16px;
}

.xp-param-box > button { margin-top:10px; }

.xp-param-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}

.xp-param-row label {
  font-size: 12px;
  font-weight: 600;
  color: var(--xp-text-2);
}

.xp-param-row textarea {
  min-height: 64px;
  resize: vertical;
  padding: 9px 10px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13px;
}

.xp-reset-link {
  background: none;
  border: none;
  color: var(--xp-brand);
  font-size: 12px;
  cursor: pointer;
}

.xp-drawer-pre {
  margin: 0;
  padding: 14px;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  font-size: 13px;
  line-height: 1.65;
  color: var(--xp-text-1);
  white-space: pre-wrap;
  word-break: break-word;
}

.xp-manual-textarea {
  width: 100%;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--xp-brand);
  background: var(--xp-bg);
  color: var(--xp-text-1);
  font-size: 13px;
  line-height: 1.6;
}

.xp-detail-block {
  margin-bottom: 14px;
}

.xp-detail-block h4 {
  margin: 0 0 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-detail-block p {
  margin: 0 !important;
  font-size: 13.5px !important;
  line-height: 1.6 !important;
  color: var(--xp-text-2);
}

.xp-empty-state {
  padding: 40px 16px;
  text-align: center;
  border: 1px dashed var(--xp-border);
  border-radius: var(--xp-radius-card);
  margin: 20px 0;
}

.xp-warn-banner {
  padding: 10px 14px;
  border-radius: 8px;
  background: rgba(245, 158, 11, 0.12);
  color: var(--xp-amber);
  font-size: 13px;
  margin-bottom: 14px;
}

.xp-toast {
  position: fixed;
  right: 24px;
  bottom: max(108px, calc(96px + env(safe-area-inset-bottom)));
  max-width:calc(100vw - 48px);
  pointer-events:none;
  z-index: 950;
  padding: 10px 16px;
  border-radius: 10px;
  background: var(--xp-brand);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: var(--xp-shadow-md);
}

.dark .xp-toast {
  color: #0b1120;
}
</style>
