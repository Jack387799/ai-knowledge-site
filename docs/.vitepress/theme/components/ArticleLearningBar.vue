<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { LEARNING_PATHS } from '../lib/learningPaths'
import {
  apiRequest,
  isHistoryRecordingEnabled,
  readLocalExtraFavorites,
  readLocalHistory,
  readLocalProgress,
  useSession,
  writeLocalExtraFavorites,
  writeLocalHistory,
  writeLocalProgress,
  type ProgressStatus
} from '../lib/api'

const { page } = useData()
const { user, authLoaded, refreshSession, cloudFavorites, cloudProgress, refreshCloudFavorites, refreshCloudProgress } =
  useSession()

const feedbackMsg = ref('')
const busy = ref(false)
const localStatus = ref<ProgressStatus>('not_started')
const localFav = ref(false)

// Use the source path so /agent and /agent/ share the learning-path ID on Workers.
const articleId = computed(() => '/' + page.value.relativePath.replace(/(?:^|\/)index\.md$/, '/').replace(/\.md$/, ''))
const isTrackableArticle = computed(() => /^\/(kb|agent|edu|prompts)\//.test(articleId.value))

const localProgress = ref<ReturnType<typeof readLocalProgress>>({})
const learningPath = computed(() => LEARNING_PATHS.find(path =>
  path.items.some(item => item.id === articleId.value)
))
const completedCount = computed(() => {
  const progress = user.value ? cloudProgress.value : localProgress.value
  return learningPath.value?.items.filter(item => progress[item.id]?.status === 'completed').length || 0
})

const articleTitle = computed(() => page.value?.title || articleId.value)

const currentStatus = computed<ProgressStatus>(() => {
  if (user.value) {
    return cloudProgress.value[articleId.value]?.status || 'not_started'
  }
  return localStatus.value
})

const isFavorited = computed(() => {
  if (user.value) {
    return cloudFavorites.value.some(
      (f) => f.resource_type === 'article' && f.resource_id === articleId.value
    )
  }
  return localFav.value
})

function syncLocalState() {
  if (typeof window === 'undefined') return
  localProgress.value = readLocalProgress()
  localStatus.value = localProgress.value[articleId.value]?.status || 'not_started'
  const favs = readLocalExtraFavorites()
  localFav.value = favs.some(
    (f) => f.resource_type === 'article' && f.resource_id === articleId.value
  )
}

function showMsg(msg: string) {
  feedbackMsg.value = msg
  setTimeout(() => {
    if (feedbackMsg.value === msg) feedbackMsg.value = ''
  }, 2400)
}

async function setProgress(status: ProgressStatus) {
  if (busy.value) return
  busy.value = true
  try {
    if (user.value) {
      const res = await apiRequest(`/api/progress/${encodeURIComponent(articleId.value)}`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      })
      if (!res.ok) {
        showMsg(res.message)
        return
      }
      await refreshCloudProgress()
      showMsg(status === 'completed' ? '已同步：标记为已完成' : status === 'review' ? '已同步：加入待复习' : '已更新状态')
    } else {
      const map = readLocalProgress()
      map[articleId.value] = {
        article_id: articleId.value,
        status,
        updated_at: new Date().toISOString()
      }
      writeLocalProgress(map)
      localProgress.value = map
      localStatus.value = status
      showMsg(status === 'completed' ? '已本地标记为已完成（登录后可同步云端）' : status === 'review' ? '已本地加入待复习' : '已改为学习中')
    }
  } finally {
    busy.value = false
  }
}

async function toggleFavorite() {
  if (busy.value) return
  busy.value = true
  try {
    if (user.value) {
      if (isFavorited.value) {
        const res = await apiRequest(
          `/api/favorites/${encodeURIComponent(articleId.value)}?type=article`,
          { method: 'DELETE' }
        )
        if (!res.ok) {
          showMsg(res.message)
          return
        }
        await refreshCloudFavorites()
        showMsg('已取消云端收藏')
      } else {
        const res = await apiRequest('/api/favorites', {
          method: 'POST',
          body: JSON.stringify({
            resourceType: 'article',
            resourceId: articleId.value,
            title: articleTitle.value,
            url: articleId.value
          })
        })
        if (!res.ok) {
          showMsg(res.message)
          return
        }
        await refreshCloudFavorites()
        showMsg('已收藏到云端账户')
      }
    } else {
      const favs = readLocalExtraFavorites()
      const idx = favs.findIndex(
        (f) => f.resource_type === 'article' && f.resource_id === articleId.value
      )
      if (idx >= 0) {
        favs.splice(idx, 1)
        localFav.value = false
        showMsg('已取消本地收藏')
      } else {
        favs.unshift({
          resource_type: 'article',
          resource_id: articleId.value,
          title: articleTitle.value,
          url: articleId.value,
          created_at: new Date().toISOString()
        })
        localFav.value = true
        showMsg('已收藏到本机浏览器')
      }
      writeLocalExtraFavorites(favs)
    }
  } finally {
    busy.value = false
  }
}

async function recordVisit() {
  if (typeof window === 'undefined' || !isTrackableArticle.value) return

  // Throttled analytics hit (at most once per session per article)
  const hitKey = `xp_hit_${articleId.value}`
  let firstVisit = true
  try {
    firstVisit = !sessionStorage.getItem(hitKey)
    sessionStorage.setItem(hitKey, '1')
  } catch { /* Storage may be restricted. */ }
  if (firstVisit) {
    apiRequest('/api/analytics/hit', {
      method: 'POST',
      body: JSON.stringify({ metricType: 'page_view', targetKey: articleId.value })
    })
  }

  if (!isHistoryRecordingEnabled()) return

  const nowIso = new Date().toISOString()
  const existing = readLocalHistory().filter((h) => h.article_id !== articleId.value)
  existing.unshift({
    article_id: articleId.value,
    title: articleTitle.value,
    url: articleId.value,
    last_read_at: nowIso,
    reading_position: 0
  })
  writeLocalHistory(existing)

  const id = articleId.value
  if (!authLoaded.value) await refreshSession()
  if (user.value && id === articleId.value) {
    apiRequest('/api/history', {
      method: 'POST',
      body: JSON.stringify({
        articleId: articleId.value,
        title: articleTitle.value,
        url: articleId.value,
        readingPosition: 0
      })
    })
  }
}

onMounted(() => {
  syncLocalState()
  recordVisit()
})

watch(
  articleId,
  () => {
    feedbackMsg.value = ''
    syncLocalState()
    recordVisit()
  }
)
</script>

<template>
  <div v-if="isTrackableArticle" class="xp-article-bar" aria-label="学习进度与收藏操作">
    <div class="path-meter" v-if="learningPath && authLoaded">
      <span>{{ learningPath.title }} · 已完成 {{ completedCount }}/{{ learningPath.items.length }}</span>
      <progress :value="completedCount" :max="learningPath.items.length" :aria-label="learningPath.title + '完成篇数'" />
    </div>
    <div class="xp-article-bar-left">
      <span class="xp-bar-label">学习记录</span>
      <button
        type="button"
        class="xp-bar-btn"
        :class="{ active: currentStatus === 'completed' }"
        :disabled="busy || !authLoaded"
        @click="setProgress(currentStatus === 'completed' ? 'in_progress' : 'completed')"
      >
        {{ currentStatus === 'completed' ? '✓ 已完成' : '标记为已完成' }}
      </button>
      <button
        type="button"
        class="xp-bar-btn"
        :class="{ warn: currentStatus === 'review' }"
        :disabled="busy || !authLoaded"
        @click="setProgress(currentStatus === 'review' ? 'in_progress' : 'review')"
      >
        {{ currentStatus === 'review' ? '★ 待复习' : '加入待复习' }}
      </button>
      <button
        type="button"
        class="xp-bar-btn"
        :class="{ active: isFavorited }"
        :disabled="busy || !authLoaded"
        @click="toggleFavorite"
      >
        {{ isFavorited ? '已收藏本文' : '收藏文章' }}
      </button>
    </div>
    <div class="xp-article-bar-right">
      <span v-if="feedbackMsg" role="status" class="xp-bar-feedback">{{ feedbackMsg }}</span>
      <a v-if="articleId === '/kb/roadmap'" class="xp-bar-link" href="/account/?tab=learning">查看个人进度 →</a>
      <a v-else class="xp-bar-link" :href="learningPath ? '/kb/roadmap#path-' + learningPath.key : '/kb/roadmap'">
        {{ learningPath ? '查看' + learningPath.shortTitle + '路线' : '查看学习路线' }} →
      </a>
    </div>
  </div>
</template>

<style scoped>
.xp-article-bar {
  margin: 26px 0 14px;
  padding: 16px 0;
  border-top: 2px solid var(--xp-brand);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.path-meter { flex-basis:100%; display:flex; align-items:center; gap:16px; font-size:13px; color:var(--xp-text-2); }
.path-meter progress { min-width:48px; flex:1; height:6px; accent-color:var(--xp-brand); }
.xp-article-bar-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.xp-bar-label {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--xp-text-3);
  margin-right: 4px;
}

.xp-bar-btn {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.xp-bar-btn:hover {
  border-color: var(--xp-brand);
}

.xp-bar-btn.active {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: var(--xp-brand-ink);
}

.xp-bar-btn.warn {
  background: var(--xp-amber-soft);
  border-color: var(--xp-amber);
  color: var(--xp-amber);
}

.xp-article-bar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.xp-bar-feedback {
  font-size: 12.5px;
  color: var(--xp-brand);
  font-weight: 600;
}

.xp-bar-link {
  font-size: 13px;
  font-weight: 600;
  color: var(--xp-brand);
  text-decoration: none;
}

.xp-bar-link:hover {
  text-decoration: underline;
}
</style>
