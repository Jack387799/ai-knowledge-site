<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import type { ToolItem } from '../../../data/tools'
import ToolLogo from './ToolLogo.vue'
import {
  apiRequest,
  readLocalExtraFavorites,
  useSession,
  writeLocalExtraFavorites
} from '../lib/api'

const props = defineProps<{
  tools: ToolItem[]
}>()

const categories = computed(() => {
  const seen = new Set<string>()
  for (const item of props.tools) {
    seen.add(item.category)
  }
  return ['全部工具', ...Array.from(seen)]
})

const selectedCategory = ref('全部工具')
const onlyFree = ref(false)
const directFilter = ref<'all' | 'direct' | 'vpn'>('all')
const keyword = ref('')
const pairings: Record<ToolItem['category'], [string, string, string]> = {
  '综合 AI 助手': ['搭配提示词广场，把目标和样例补全。再开一轮对话，专门检查遗漏的条件。', '/kb/04-ai-workflow', '如何拆分任务'],
  'AI 搜索与研究': ['搭配原文阅读器，逐条定位作者、日期和页码。遇到二次转载就沿引用找原文。', '/edu/student-research', '做一份文献证据表'],
  'AI 编程与建站': ['搭配浏览器开发者工具。先在本机复现，再只提交最小改动。', '/kb/02-quick-start', '做一个番茄钟'],
  'AI 图片生成': ['先用对话工具整理主体、光线和构图。生成后用排版工具添加文字，避免错字。', '/kb/image-video-guide', '把构图写成提示词'],
  'AI 视频生成': ['用表格逐镜列出动作和时长，先验证一个镜头，再用剪辑软件拼接。', '/kb/image-video-guide', '从分镜到视频'],
  'AI 办公与文档': ['先在电子表格里核对总数，再整理成摘要。给每条结论留一个来源单元格。', '/kb/office-efficiency', '从表格到汇报'],
  'AI 教育与学习': ['先写出自己的解法，请助手只指出第一处错误，再用数学实验室验证猜想。', '/edu/student-math-english', '用错题练推导'],
  'AI Agent 与自动化': ['搭配测试文件夹，先要求列出预计改动。核对范围后再逐步执行。', '/agent/', '看懂工具调用'],
  'AI 知识库管理': ['搭配检索工具，给文档加上版本日期。用一个有答案和一个无答案的问题验收。', '/kb/ai-rag-kb', '搭一套可查证的资料库']
}
const pairing = computed(() => activeTool.value && pairings[activeTool.value.category])
const activeTool = ref<ToolItem | null>(null)
const closeBtnRef = ref<HTMLButtonElement | null>(null)
let lastTriggerEl: HTMLElement | null = null
const { user, cloudFavorites, refreshCloudFavorites } = useSession()
const favToast = ref('')
const localToolFavIds = ref<Set<string>>(new Set())

function isToolFavorited(name: string): boolean {
  if (user.value) {
    return cloudFavorites.value.some((f) => f.resource_type === 'tool' && f.resource_id === name)
  }
  return localToolFavIds.value.has(name)
}

async function toggleToolFavorite(item: ToolItem) {
  const removing = isToolFavorited(item.name)
  if (user.value) {
    if (removing) {
      const res = await apiRequest(
        `/api/favorites/${encodeURIComponent(item.name)}?type=tool`,
        { method: 'DELETE' }
      )
      if (!res.ok) {
        favToast.value = res.message
        return
      }
      favToast.value = '已取消工具收藏'
    } else {
      const res = await apiRequest('/api/favorites', {
        method: 'POST',
        body: JSON.stringify({
          resourceType: 'tool',
          resourceId: item.name,
          title: item.name,
          url: `/tools/?tool=${encodeURIComponent(item.name)}`
        })
      })
      if (!res.ok) {
        favToast.value = res.message
        return
      }
      favToast.value = '已收藏到云端账户'
    }
    await refreshCloudFavorites()
  } else {
    const extras = readLocalExtraFavorites()
    const idx = extras.findIndex((f) => f.resource_type === 'tool' && f.resource_id === item.name)
    if (idx >= 0) {
      extras.splice(idx, 1)
      localToolFavIds.value.delete(item.name)
      favToast.value = '已取消本机收藏'
    } else {
      extras.unshift({
        resource_type: 'tool',
        resource_id: item.name,
        title: item.name,
        url: `/tools/?tool=${encodeURIComponent(item.name)}`,
        created_at: new Date().toISOString()
      })
      localToolFavIds.value.add(item.name)
      favToast.value = '已收藏到本机（登录后可云端同步）'
    }
    writeLocalExtraFavorites(extras)
  }
  setTimeout(() => {
    favToast.value = ''
  }, 2200)
}

const hasFilters = computed(
  () =>
    selectedCategory.value !== '全部工具' ||
    onlyFree.value ||
    directFilter.value !== 'all' ||
    keyword.value.trim().length > 0
)

function clearFilters() {
  selectedCategory.value = '全部工具'
  onlyFree.value = false
  directFilter.value = 'all'
  keyword.value = ''
}

const filteredTools = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return props.tools.filter((item) => {
    if (selectedCategory.value !== '全部工具' && item.category !== selectedCategory.value) {
      return false
    }
    if (onlyFree.value && item.price === '付费') {
      return false
    }
    if (directFilter.value === 'direct' && !item.direct) {
      return false
    }
    if (directFilter.value === 'vpn' && item.direct) {
      return false
    }
    if (q) {
      const hay = [
        item.name,
        item.company,
        item.category,
        item.useCase,
        item.desc,
        item.audience,
        item.price,
        item.priceDetail
      ]
        .join(' ')
        .toLowerCase()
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

async function openDrawer(item: ToolItem, event: Event) {
  lastTriggerEl = event.currentTarget as HTMLElement
  activeTool.value = item
  favToast.value = ''
  apiRequest('/api/analytics/hit', {
    method: 'POST',
    body: JSON.stringify({ metricType: 'tool_view', targetKey: item.name })
  })
  await nextTick()
  closeBtnRef.value?.focus()
}

function closeDrawer() {
  activeTool.value = null
  nextTick(() => {
    lastTriggerEl?.focus()
    lastTriggerEl = null
  })
}

function onKeydown(e: KeyboardEvent) {
  if (!activeTool.value) return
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

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  const extras = readLocalExtraFavorites()
  localToolFavIds.value = new Set(
    extras.filter((f) => f.resource_type === 'tool').map((f) => f.resource_id)
  )
  const targetName = new URLSearchParams(window.location.search).get('tool')
  if (targetName) {
    const found = props.tools.find((t) => t.name === targetName)
    if (found) {
      activeTool.value = found
      nextTick(() => closeBtnRef.value?.focus())
    }
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="xp-tools-root">
    <div class="xp-toolbar">
      <div class="xp-search-row">
        <input
          v-model="keyword"
          class="xp-search-input"
          type="search"
          aria-label="搜索 AI 工具"
          placeholder="搜索工具、公司或价格"
        />
        <span class="xp-count-meta">
          共收录 {{ tools.length }} 款 · 当前显示 {{ filteredTools.length }} 款
        </span>
      </div>

      <div class="xp-filter-row" role="group" aria-label="工具分类筛选">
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
      </div>

      <div class="xp-filter-row" role="group" aria-label="费用与访问条件筛选">
        <button
          type="button"
          class="xp-pill"
          :class="{ active: onlyFree }"
          @click="onlyFree = !onlyFree"
        >
          有免费额度
        </button>
        <button
          type="button"
          class="xp-pill"
          :class="{ active: directFilter === 'direct' }"
          @click="directFilter = directFilter === 'direct' ? 'all' : 'direct'"
        >
          国内直连
        </button>
        <button
          type="button"
          class="xp-pill"
          :class="{ active: directFilter === 'vpn' }"
          @click="directFilter = directFilter === 'vpn' ? 'all' : 'vpn'"
        >
          需网络工具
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

    <div v-if="groupedTools.length === 0" class="xp-empty-state">
      <p>没有找到符合条件的 AI 工具。</p>
      <button type="button" class="xp-pill active" @click="clearFilters">清空筛选并查看全部</button>
    </div>

    <section v-for="group in groupedTools" :key="group.category" class="xp-tool-section">
      <h2>{{ group.category }}（{{ group.items.length }}）</h2>
      <div class="xp-tool-grid">
        <article v-for="item in group.items" :key="item.name" class="xp-tool-card">
          <div class="xp-tool-main">
            <div class="xp-tool-head">
              <ToolLogo :tool="item" />
              <div class="xp-tool-titles">
                <h3 class="xp-tool-name">{{ item.name }}</h3>
                <span class="xp-tool-company">{{ item.company }}</span>
              </div>
            </div>
            <p class="xp-tool-desc">{{ item.desc }}</p>
          </div>

          <div class="xp-tool-bottom">
            <div class="xp-tool-tags">
              <span class="xp-badge" :class="priceClass(item.price)">{{ item.price }}</span>
              <span class="xp-badge neutral">{{ item.direct ? '国内直连' : '需网络工具' }}</span>
            </div>
            <div class="xp-tool-actions">
              <button
                type="button"
                class="xp-card-btn"
                @click="openDrawer(item, $event)"
              >
                查看详情
              </button>
              <a
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                class="xp-card-link"
              >
                访问官网 ↗
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- 详情抽屉 -->
    <div
      v-if="activeTool"
      class="xp-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="`${activeTool.name} 工具详情`"
      @click.self="closeDrawer"
    >
      <div class="xp-drawer">
        <div class="xp-drawer-head">
          <div>
            <div class="xp-tool-head">
              <ToolLogo :tool="activeTool" />
              <div class="xp-tool-titles">
                <h3 class="xp-tool-name">{{ activeTool.name }}</h3>
                <span class="xp-tool-company">{{ activeTool.company }}</span>
              </div>
            </div>
            <div class="xp-tool-tags">
              <span class="xp-badge" :class="priceClass(activeTool.price)">{{ activeTool.price }}</span>
              <span class="xp-badge neutral">{{ activeTool.direct ? '国内直连' : '需网络工具' }}</span>
              <span class="xp-badge neutral">{{ activeTool.category }}</span>
            </div>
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
          <div class="xp-detail-block">
            <h4>工具简介</h4>
            <p>{{ activeTool.desc }}</p>
          </div>
          <div class="xp-detail-block">
            <h4>适合什么人</h4>
            <p>{{ activeTool.audience }}</p>
          </div>
          <div class="xp-detail-block">
            <h4>可以解决哪些问题</h4>
            <p>{{ activeTool.useCase }}</p>
          </div>
          <div class="xp-detail-block">
            <h4>优点与局限</h4>
            <p>{{ activeTool.prosAndCons }}</p>
          </div>
          <div class="xp-detail-block">
            <h4>免费额度与付费方式</h4>
            <p>{{ activeTool.priceDetail }}（具体以官网最新说明为准）</p>
          </div>
          <div class="xp-detail-block">
            <h4>快速上手步骤</h4>
            <p>{{ activeTool.quickStart }}</p>
          </div>
          <div v-if="pairing" class="xp-detail-block">
            <h4>推荐搭配使用技巧</h4>
            <p>{{ pairing[0] }}</p>
            <a class="xp-tutorial" :href="pairing[1]">{{ pairing[2] }} →</a>
          </div>
          <p class="xp-verified-note">信息核验日期：{{ activeTool.verifiedAt }}</p>
        </div>

        <div class="xp-drawer-foot">
          <a href="/kb/models-guide" class="xp-pill" style="text-decoration: none; display: inline-flex; align-items: center;">
            查看选型对比教程
          </a>
          <a
            :href="activeTool.url"
            target="_blank"
            rel="noopener noreferrer"
            class="xp-pill active"
            style="text-decoration: none; display: inline-flex; align-items: center;"
          >
            前往官方网站 ↗
          </a>
          <button
            type="button"
            class="xp-pill"
            :class="{ active: isToolFavorited(activeTool.name) }"
            @click="toggleToolFavorite(activeTool)"
          >
            {{ isToolFavorited(activeTool.name) ? '★ 已收藏工具' : '☆ 收藏工具' }}
          </button>
          <span v-if="favToast" role="status" style="font-size: 12.5px; color: var(--xp-brand); margin-left: 6px;">{{ favToast }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-tool-section {
  margin-top: 28px;
}

.xp-tool-section:first-of-type h2 {
  border-top: none;
  padding-top: 0;
  margin-top: 16px;
}

.xp-tool-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 16px;
  margin-top: 14px;
}

.xp-tool-card {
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

.xp-tool-card:hover {
  border-color: var(--xp-brand);
  transform: translateY(-2px);
  box-shadow: var(--xp-shadow-sm);
}

.xp-tool-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.xp-tool-titles {
  min-width: 0;
}

.xp-tool-head .xp-tool-name {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--xp-text-1);
  line-height: 1.3;
}

.xp-drawer-head .xp-tool-name {
  font-size: 20px;
}

.xp-tool-company {
  font-size: 12.5px;
  color: var(--xp-text-3);
}

.xp-tool-desc {
  margin: 0 !important;
  font-size: 13.5px !important;
  line-height: 1.6 !important;
  color: var(--xp-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.xp-tool-bottom {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--xp-border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.xp-tool-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.xp-tool-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.xp-card-btn {
  min-height: 34px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-1);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--xp-transition);
}

.xp-card-btn:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-card-link {
  font-size: 13px;
  font-weight: 600;
  color: var(--xp-brand);
  text-decoration: none;
}

.xp-card-link:hover {
  text-decoration: underline;
}

.xp-empty-state {
  padding: 40px 16px;
  text-align: center;
  border: 1px dashed var(--xp-border);
  border-radius: var(--xp-radius-card);
  margin: 20px 0;
}

.xp-detail-block {
  margin-bottom: 16px;
}

.xp-detail-block h4 {
  margin: 0 0 4px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-detail-block p {
  margin: 0 !important;
  font-size: 14px !important;
  line-height: 1.65 !important;
  color: var(--xp-text-2);
}

.xp-verified-note {
  font-size: 12px !important;
  color: var(--xp-text-3) !important;
  margin-top: 12px !important;
}
</style>
