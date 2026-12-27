<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vitepress'
import {
  apiRequest,
  readLocalExtraFavorites,
  readLocalPromptIds,
  isHistoryRecordingEnabled,
  readLocalHistory,
  readLocalProgress,
  setHistoryRecordingEnabled,
  useSession,
  writeLocalHistory,
  type FavoriteRecord,
  type HistoryRecord
} from '../lib/api'
import { LEARNING_PATHS } from '../lib/learningPaths'

const router = useRouter()
const {
  user,
  authLoaded,
  cloudFavorites,
  cloudProgress,
  refreshSession,
  refreshCloudFavorites,
  logoutSession,
  mergeLocalDataToCloud
} = useSession()

type TabKey = 'overview' | 'favorites' | 'learning' | 'history' | 'settings'
const activeTab = ref<TabKey>('overview')

const favFilter = ref<'all' | 'tool' | 'prompt' | 'article' | 'project' | 'edu'>('all')
const favSearch = ref('')
const historyItems = ref<HistoryRecord[]>([])
const historyEnabled = ref(true)
const profileStats = ref({
  favoritesCount: 0,
  completedCount: 0,
  reviewCount: 0,
  historyCount: 0,
  studyPlansCount: 0,
  experimentsCount: 0
})

const editName = ref('')
const deletePassword = ref('')
const loading = ref(true)
const dataError = ref(false)
const toast = ref('')
const pendingLocalCount = ref(0)

function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => {
    if (toast.value === msg) toast.value = ''
  }, 2600)
}

const filteredFavorites = computed<FavoriteRecord[]>(() => {
  const kw = favSearch.value.trim().toLowerCase()
  return cloudFavorites.value.filter((item) => {
    if (favFilter.value !== 'all' && item.resource_type !== favFilter.value) return false
    if (kw) {
      const hay = `${item.title} ${item.resource_id} ${item.resource_type}`.toLowerCase()
      return hay.includes(kw)
    }
    return true
  })
})

const pathProgressList = computed(() => {
  const source = user.value ? cloudProgress.value : readLocalProgress()
  return LEARNING_PATHS.map((p) => {
    const done = p.items.filter((item) => source[item.id]?.status === 'completed').length
    const review = p.items.filter((item) => source[item.id]?.status === 'review').length
    const nextItem = p.items.find((item) => source[item.id]?.status !== 'completed') || p.items[0]
    const pct = p.items.length ? Math.round((done / p.items.length) * 100) : 0
    return {
      ...p,
      done,
      review,
      total: p.items.length,
      pct,
      nextItem
    }
  })
})

const reviewList = computed(() => {
  const source = user.value ? cloudProgress.value : readLocalProgress()
  const allItems = LEARNING_PATHS.flatMap((p) => p.items)
  return Object.values(source)
    .filter((p) => p.status === 'review')
    .map((p) => {
      const found = allItems.find((i) => i.id === p.article_id)
      return {
        articleId: p.article_id,
        title: found?.title || p.article_id,
        url: found?.url || p.article_id
      }
    })
})

async function loadAccountData() {
  loading.value = true
  dataError.value = false
  historyEnabled.value = isHistoryRecordingEnabled()

  const u = await refreshSession()
  if (!u) {
    loading.value = false
    historyItems.value = readLocalHistory()
    return
  }

  // A successful sign-in may already have merged these local backups.
  const synced = new Set(cloudFavorites.value.map(f => f.resource_type + ':' + f.resource_id))
  pendingLocalCount.value =
    readLocalPromptIds().filter(id => !synced.has('prompt:' + id)).length +
    readLocalExtraFavorites().filter(f => !synced.has(f.resource_type + ':' + f.resource_id)).length +
    Object.keys(readLocalProgress()).filter(id => !cloudProgress.value[id]).length
  editName.value = u.displayName
  const [profRes, histRes] = await Promise.all([
    apiRequest<{ stats: typeof profileStats.value }>('/api/user/profile'),
    apiRequest<{ items: HistoryRecord[] }>('/api/history')
  ])
  dataError.value = !profRes.ok || !histRes.ok
  loading.value = false
  if (profRes.ok) profileStats.value = profRes.data.stats
  if (histRes.ok) historyItems.value = histRes.data.items
}

async function handleMerge() {
  const res = await mergeLocalDataToCloud()
  showToast(res.message)
  await loadAccountData()
}

async function removeFavorite(item: FavoriteRecord) {
  if (!item.id) return
  const res = await apiRequest(`/api/favorites/${item.id}`, { method: 'DELETE' })
  if (!res.ok) {
    showToast(res.message)
    return
  }
  await refreshCloudFavorites()
  await loadAccountData()
  showToast('已取消收藏')
}

async function deleteHistoryItem(articleId: string) {
  if (user.value) {
    const res = await apiRequest(`/api/history/${encodeURIComponent(articleId)}`, { method: 'DELETE' })
    if (!res.ok) return showToast(res.message)
  }
  const next = historyItems.value.filter((h) => h.article_id !== articleId)
  historyItems.value = next
  writeLocalHistory(next)
  showToast('已删除该条记录')
}

async function clearAllHistory() {
  if (user.value) {
    const res = await apiRequest('/api/history', { method: 'DELETE' })
    if (!res.ok) return showToast(res.message)
  }
  historyItems.value = []
  writeLocalHistory([])
  showToast('已清空阅读历史')
}

function toggleHistoryRecording() {
  historyEnabled.value = !historyEnabled.value
  setHistoryRecordingEnabled(historyEnabled.value)
  showToast(historyEnabled.value ? '已开启阅读历史记录' : '已关闭阅读历史记录')
}

async function saveDisplayName() {
  const res = await apiRequest<{ user: { displayName: string } }>('/api/user/profile', {
    method: 'PATCH',
    body: JSON.stringify({ displayName: editName.value.trim() })
  })
  if (!res.ok) {
    showToast(res.message)
    return
  }
  await refreshSession(true)
  showToast('昵称已更新')
}

async function handleDeleteAccount() {
  if (!deletePassword.value) {
    showToast('请输入当前密码确认注销')
    return
  }
  const res = await apiRequest('/api/user/account', {
    method: 'DELETE',
    body: JSON.stringify({ password: deletePassword.value })
  })
  if (!res.ok) {
    showToast(res.message)
    return
  }
  await refreshSession(true)
  router.go('/')
}

async function handleLogout() {
  await logoutSession()
  router.go('/')
}

function typeLabel(t: string): string {
  const map: Record<string, string> = {
    tool: 'AI 工具',
    prompt: '提示词',
    article: '知识文章',
    project: '实战项目',
    edu: '教育资源'
  }
  return map[t] || t
}

onMounted(() => {
  const tab = new URLSearchParams(window.location.search).get('tab') as TabKey | null
  if (tab && ['overview', 'favorites', 'learning', 'history', 'settings'].includes(tab)) {
    activeTab.value = tab
  }
  loadAccountData()
})
</script>

<template>
  <div class="xp-account-shell">
    <div v-if="loading" role="status" class="xp-empty">正在读取学习记录…</div>
    <div v-else-if="dataError" role="alert" class="xp-empty">学习记录加载不完整。<button @click="loadAccountData">重试</button></div>
    <div v-else-if="authLoaded && !user" class="xp-guest-box">
      <h1>个人学习中心</h1>
      <p>
        当前为未登录浏览模式：你依然可以免费学习所有文章、体验数学实验室、并在本机浏览器记录收藏和学习进度。
        登录后可合并本机收藏和学习进度。
      </p>
      <div class="xp-guest-actions">
        <a class="xp-btn-primary" href="/account/login">登录 / 注册云端同步</a>
        <a class="xp-btn-ghost" href="/kb/">继续免费学习</a>
        <a class="xp-btn-ghost" href="/edu/study-planner">我的学习计划</a>
      </div>

      <h2 style="margin-top: 28px;">本机学习路线进度预览</h2>
      <div class="xp-paths-grid">
        <div v-for="p in pathProgressList" :key="p.key" class="xp-path-card">
          <div class="xp-path-head">
            <strong>{{ p.title }}</strong>
            <span>{{ p.done }}/{{ p.total }} 篇（{{ p.pct }}%）</span>
          </div>
          <div class="xp-bar-track"><div class="xp-bar-fill" :style="{ width: p.pct + '%' }" /></div>
          <a class="xp-path-next" :href="p.nextItem.url">{{ p.done === p.total ? '重新阅读' : '继续' }}：{{ p.nextItem.title }} →</a>
        </div>
      </div>
    </div>

    <div v-else-if="user" class="xp-account-grid">
      <aside class="xp-account-nav" aria-label="个人中心导航">
        <div class="xp-user-brief">
          <div class="xp-user-avatar">{{ user.displayName.slice(0, 1).toUpperCase() }}</div>
          <div>
            <strong>{{ user.displayName }}</strong>
            <span>{{ user.email }}</span>
          </div>
        </div>

        <button type="button" class="xp-side-btn" :class="{ active: activeTab === 'overview' }" @click="activeTab = 'overview'">学习概览</button>
        <button type="button" class="xp-side-btn" :class="{ active: activeTab === 'favorites' }" @click="activeTab = 'favorites'">云端收藏（{{ cloudFavorites.length }}）</button>
        <button type="button" class="xp-side-btn" :class="{ active: activeTab === 'learning' }" @click="activeTab = 'learning'">学习路线进度</button>
        <button type="button" class="xp-side-btn" :class="{ active: activeTab === 'history' }" @click="activeTab = 'history'">阅读历史</button>
        <button type="button" class="xp-side-btn" :class="{ active: activeTab === 'settings' }" @click="activeTab = 'settings'">账号设置</button>

        <div class="xp-side-links">
          <a href="/edu/study-planner">个人学习计划 →</a>
          <a v-if="user.role === 'admin'" href="/admin/">管理后台 →</a>
          <button type="button" class="xp-side-logout" @click="handleLogout">退出登录</button>
        </div>
      </aside>

      <main class="xp-account-main">
        <div v-if="toast" class="xp-toast" role="status">{{ toast }}</div>

        <div v-if="pendingLocalCount > 0 && activeTab === 'overview'" class="xp-merge-banner">
          <div>
            <strong>检测到本机浏览器有 {{ pendingLocalCount }} 条离线收藏或学习记录</strong>
            <p>可将本机记录合并到当前云端账户（不会删除你的本机原有数据）。</p>
          </div>
          <button type="button" class="xp-btn-primary" @click="handleMerge">合并到云端</button>
        </div>

        <!-- Overview -->
        <section v-if="activeTab === 'overview'">
          <h1>欢迎回来，{{ user.displayName }}</h1>
          <div class="xp-stat-grid">
            <div class="xp-stat-card">
              <span>已完成文章</span>
              <strong>{{ profileStats.completedCount }}</strong>
            </div>
            <div class="xp-stat-card">
              <span>云端收藏</span>
              <strong>{{ profileStats.favoritesCount }}</strong>
            </div>
            <div class="xp-stat-card">
              <span>待复习文章</span>
              <strong>{{ profileStats.reviewCount }}</strong>
            </div>
            <div class="xp-stat-card">
              <span>学习计划 / 数学实验</span>
              <strong>{{ profileStats.studyPlansCount }} / {{ profileStats.experimentsCount }}</strong>
            </div>
          </div>

          <h2>待复习内容</h2>
          <div v-if="reviewList.length === 0" class="xp-empty">暂无标记为“待复习”的文章，可在任意教程页底部一键添加。</div>
          <ul v-else class="xp-clean-list">
            <li v-for="item in reviewList" :key="item.articleId">
              <a :href="item.url">{{ item.title }}</a>
            </li>
          </ul>

          <h2>最近浏览</h2>
          <div v-if="historyItems.length === 0" class="xp-empty">暂无阅读记录。</div>
          <ul v-else class="xp-clean-list">
            <li v-for="h in historyItems.slice(0, 5)" :key="h.article_id">
              <a :href="h.url || h.article_id">{{ h.title || h.article_id }}</a>
              <span class="xp-time">{{ h.last_read_at.slice(0, 10) }}</span>
            </li>
          </ul>
        </section>

        <!-- Favorites -->
        <section v-else-if="activeTab === 'favorites'">
          <h1>云端收藏</h1>
          <div class="xp-filter-row">
            <input v-model="favSearch" type="search" placeholder="搜索收藏标题或编号..." />
            <select v-model="favFilter" aria-label="按类型筛选">
              <option value="all">全部类型</option>
              <option value="tool">AI 工具</option>
              <option value="prompt">提示词</option>
              <option value="article">知识文章</option>
              <option value="project">实战项目</option>
              <option value="edu">教育资源</option>
            </select>
          </div>
          <div v-if="filteredFavorites.length === 0" class="xp-empty">没有符合条件的云端收藏。</div>
          <div v-else class="xp-fav-list">
            <div v-for="item in filteredFavorites" :key="`${item.resource_type}:${item.resource_id}`" class="xp-fav-row">
              <div>
                <span class="xp-type-pill">{{ typeLabel(item.resource_type) }}</span>
                <a v-if="item.url" :href="item.url">{{ item.title || item.resource_id }}</a>
                <strong v-else>{{ item.title || item.resource_id }}</strong>
              </div>
              <button type="button" class="xp-btn-sm" @click="removeFavorite(item)">取消收藏</button>
            </div>
          </div>
        </section>

        <!-- Learning Paths -->
        <section v-else-if="activeTab === 'learning'">
          <h1>6 条系统学习路线</h1>
          <div class="xp-paths-grid">
            <div v-for="p in pathProgressList" :key="p.key" class="xp-path-card">
              <div class="xp-path-head">
                <strong>{{ p.title }}</strong>
                <span>已完成 {{ p.done }}/{{ p.total }}（{{ p.pct }}%）</span>
              </div>
              <p class="xp-path-goal">{{ p.goal }}</p>
              <div class="xp-bar-track"><div class="xp-bar-fill" :style="{ width: p.pct + '%' }" /></div>
              <a class="xp-path-next" :href="p.nextItem.url">{{ p.done === p.total ? '重新阅读' : '继续下一篇' }}：{{ p.nextItem.title }} →</a>
            </div>
          </div>
        </section>

        <!-- History -->
        <section v-else-if="activeTab === 'history'">
          <div class="xp-hist-head">
            <h1>阅读历史</h1>
            <div class="xp-hist-actions">
              <button type="button" class="xp-btn-sm" @click="toggleHistoryRecording">
                {{ historyEnabled ? '暂停记录' : '已关闭（点击开启）' }}
              </button>
              <button type="button" class="xp-btn-sm danger" @click="clearAllHistory">清空全部</button>
            </div>
          </div>
          <div v-if="historyItems.length === 0" class="xp-empty">暂无阅读历史记录。</div>
          <div v-else class="xp-fav-list">
            <div v-for="h in historyItems" :key="h.article_id" class="xp-fav-row">
              <div>
                <a :href="h.url || h.article_id">{{ h.title || h.article_id }}</a>
                <span class="xp-time" style="margin-left: 8px;">{{ h.last_read_at.slice(0, 16).replace('T', ' ') }}</span>
              </div>
              <button type="button" class="xp-btn-sm" @click="deleteHistoryItem(h.article_id)">删除</button>
            </div>
          </div>
        </section>

        <!-- Settings -->
        <section v-else-if="activeTab === 'settings'">
          <h1>账号设置</h1>
          <div class="xp-setting-box">
            <label for="xp-edit-name">显示昵称</label>
            <div class="xp-inline-form">
              <input id="xp-edit-name" v-model="editName" type="text" maxlength="32" />
              <button type="button" class="xp-btn-primary" @click="saveDisplayName">保存昵称</button>
            </div>
          </div>

          <div class="xp-setting-box danger-zone">
            <h3>注销账户（不可恢复）</h3>
            <p>注销后将永久删除你的个人资料、云端收藏、学习进度、学习计划与实验笔记。</p>
            <div class="xp-inline-form">
              <input v-model="deletePassword" type="password" placeholder="输入当前密码确认注销" />
              <button type="button" class="xp-btn-sm danger" @click="handleDeleteAccount">确认注销账户</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.xp-account-shell { max-width: 1060px; margin: 24px auto 48px; padding: 0 16px; }
.xp-guest-box { padding: 28px; border-radius: 16px; border: 1px solid var(--xp-border); background: var(--xp-surface); }
.xp-guest-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 16px; }
.xp-account-grid { display: grid; grid-template-columns: 230px 1fr; gap: 22px; align-items: start; }
.xp-account-nav { padding: 16px; border-radius: 16px; border: 1px solid var(--xp-border); background: var(--xp-surface); display: grid; gap: 6px; }
.xp-user-brief { display: flex; align-items: center; gap: 10px; padding-bottom: 12px; margin-bottom: 6px; border-bottom: 1px solid var(--xp-border); }
.xp-user-avatar { width: 38px; height: 38px; border-radius: 999px; background: var(--xp-brand); color: var(--xp-brand-ink); display: flex; align-items: center; justify-content: center; font-weight: 700; flex-shrink: 0; }
.xp-user-brief strong { display: block; font-size: 14.5px; color: var(--xp-text-1); }
.xp-user-brief span { display: block; font-size: 12px; color: var(--xp-text-3); max-width: 145px; overflow: hidden; text-overflow: ellipsis; }
.xp-side-btn { text-align: left; padding: 9px 12px; border: none; border-radius: 9px; background: transparent; color: var(--xp-text-2); font-size: 14px; font-weight: 600; cursor: pointer; }
.xp-side-btn.active { background: var(--xp-brand-soft); color: var(--xp-brand); }
.xp-side-links { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--xp-border); display: grid; gap: 8px; }
.xp-side-links a { font-size: 13.5px; color: var(--xp-brand); text-decoration: none; padding: 4px 8px; }
.xp-side-logout { text-align: left; padding: 6px 8px; border: none; background: transparent; color: #b91c1c; font-size: 13.5px; cursor: pointer; }
.xp-account-main { padding: 24px; border-radius: 16px; border: 1px solid var(--xp-border); background: var(--xp-surface); min-width: 0; }
.xp-toast { margin-bottom: 16px; padding: 10px 14px; border-radius: 10px; background: var(--xp-brand-soft); color: var(--xp-brand); font-size: 13.5px; font-weight: 600; }
.xp-merge-banner { margin-bottom: 20px; padding: 14px 16px; border-radius: 12px; border: 1px solid var(--xp-brand); background: var(--xp-brand-soft); display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.xp-merge-banner p { margin: 4px 0 0 !important; font-size: 13.5px !important; }
.xp-stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 16px 0 24px; }
.xp-stat-card { padding: 14px 16px; border-radius: 12px; border: 1px solid var(--xp-border); background: var(--xp-bg); }
.xp-stat-card span { display: block; font-size: 12.5px; color: var(--xp-text-3); }
.xp-stat-card strong { display: block; margin-top: 6px; font-size: 24px; color: var(--xp-text-1); }
.xp-paths-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 14px; }
.xp-path-card { padding: 16px; border-radius: 12px; border: 1px solid var(--xp-border); background: var(--xp-bg); display: grid; gap: 10px; }
.xp-path-head { display: flex; justify-content: space-between; gap: 8px; font-size: 14px; }
.xp-path-goal { margin: 0 !important; font-size: 13px !important; color: var(--xp-text-3); }
.xp-bar-track { height: 8px; border-radius: 999px; background: var(--xp-surface-2); overflow: hidden; }
.xp-bar-fill { height: 100%; background: var(--xp-brand); }
.xp-path-next { font-size: 13px; font-weight: 600; color: var(--xp-brand); text-decoration: none; }
.xp-filter-row { display: flex; gap: 10px; margin: 14px 0; flex-wrap: wrap; }
.xp-filter-row input, .xp-filter-row select, .xp-inline-form input { height: 38px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--xp-border); background: var(--xp-bg); color: var(--xp-text-1); }
.xp-filter-row input { flex: 1; min-width: 180px; }
.xp-fav-list { display: grid; gap: 10px; }
.xp-fav-row { padding: 12px 14px; border-radius: 10px; border: 1px solid var(--xp-border); background: var(--xp-bg); display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.xp-type-pill { font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: var(--xp-brand-soft); color: var(--xp-brand); margin-right: 8px; }
.xp-btn-primary { padding: 9px 16px; border-radius: 9px; border: none; background: var(--xp-brand); color: var(--xp-brand-ink); font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
.xp-btn-ghost { padding: 9px 16px; border-radius: 9px; border: 1px solid var(--xp-border); background: var(--xp-surface); color: var(--xp-text-1); font-size: 14px; font-weight: 600; text-decoration: none; }
.xp-btn-sm { padding: 5px 10px; border-radius: 7px; border: 1px solid var(--xp-border); background: var(--xp-surface); color: var(--xp-text-2); font-size: 12.5px; cursor: pointer; }
.xp-btn-sm.danger { color: #b91c1c; border-color: #fecaca; }
.xp-empty { padding: 20px; border-radius: 10px; background: var(--xp-bg); color: var(--xp-text-3); font-size: 14px; }
.xp-clean-list { margin: 10px 0 20px; padding-left: 18px; }
.xp-time { font-size: 12px; color: var(--xp-text-3); }
.xp-hist-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.xp-hist-actions { display: flex; gap: 8px; }
.xp-setting-box { padding: 16px; border-radius: 12px; border: 1px solid var(--xp-border); background: var(--xp-bg); margin-top: 14px; }
.xp-setting-box label { display: block; font-size: 13.5px; font-weight: 600; margin-bottom: 8px; }
.xp-inline-form { display: flex; gap: 10px; flex-wrap: wrap; }
.danger-zone { border-color: #fecaca; }
@media (max-width: 820px) {
  .xp-account-grid { grid-template-columns: minmax(0, 1fr); gap:14px; }
  .xp-account-nav { grid-template-columns: repeat(2,minmax(0,1fr)); gap:4px; padding:12px; }
  .xp-account-nav .xp-user-brief { grid-column:1/-1; }
  .xp-user-brief span { max-width:230px; white-space:nowrap; }
  .xp-account-nav .xp-side-btn { padding:6px 8px; }
  .xp-account-nav .xp-side-links { grid-column:1/-1; display:flex; flex-wrap:wrap; align-items:center; }
  .xp-side-links a { display:inline-flex; align-items:center; min-height:42px; }
  .xp-side-links .xp-side-logout { margin-left:auto; }
  .xp-account-main { padding:16px; }
  .xp-guest-box { padding:18px; }
  .xp-guest-box h1, .xp-account-main h1 { font-size:22px; line-height:1.45; }
  .xp-guest-box h2 { font-size:18px; }
  .xp-guest-box p { margin:12px 0; color:var(--xp-text-2); line-height:1.75; }
  .xp-stat-grid { grid-template-columns: repeat(2, 1fr); }
  .xp-paths-grid { grid-template-columns: 1fr; }
}
</style>
