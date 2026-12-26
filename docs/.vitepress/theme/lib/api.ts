import { ref } from 'vue'

export interface SessionUser {
  id: string
  email: string
  displayName: string
  avatarUrl: string
  role: 'user' | 'admin'
  status: 'active' | 'disabled'
  createdAt: string
}

export interface FavoriteRecord {
  id?: number
  resource_type: 'tool' | 'prompt' | 'article' | 'project' | 'edu'
  resource_id: string
  title: string
  url: string
  created_at?: string
}

export type ProgressStatus = 'not_started' | 'in_progress' | 'completed' | 'review'

export interface ProgressRecord {
  article_id: string
  status: ProgressStatus
  completed_at?: string | null
  updated_at?: string
}

export interface HistoryRecord {
  article_id: string
  title: string
  url: string
  last_read_at: string
  reading_position: number
}

export const LOCAL_FAVORITE_PROMPTS_KEY = 'xp_studio_favorite_prompts_v1'
export const LOCAL_FAVORITES_EXTRA_KEY = 'xp_studio_favorites_extra_v1'
export const LOCAL_PROGRESS_KEY = 'xp_studio_learning_progress_v1'
export const LOCAL_HISTORY_KEY = 'xp_studio_reading_history_v1'
export const LOCAL_HISTORY_ENABLED_KEY = 'xp_studio_history_enabled_v1'

const currentUser = ref<SessionUser | null>(null)
const authLoaded = ref(false)
const turnstileEnabled = ref(false)
const turnstileSiteKey = ref('')
const inviteRequired = ref(false)
const cloudFavorites = ref<FavoriteRecord[]>([])
const cloudProgress = ref<Record<string, ProgressRecord>>({})

let inflightMe: Promise<SessionUser | null> | null = null

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: true; data: T } | { ok: false; message: string; status: number; code?: string }> {
  if (typeof window === 'undefined') {
    return { ok: false, message: 'SSR 环境不请求接口', status: 0 }
  }
  const headers = new Headers(options.headers)
  headers.set('X-Requested-With', 'fetch')
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  try {
    const res = await fetch(path, {
      ...options,
      headers,
      credentials: 'include'
    })
    const ct = res.headers.get('Content-Type') || ''
    if (!ct.includes('application/json')) {
      return {
        ok: false,
        message: '当前预览为纯静态模式（未启动 Workers API 服务）',
        status: res.status
      }
    }
    const payload = (await res.json()) as {
      ok?: boolean
      data?: T
      error?: { code?: string; message?: string }
    }
    if (!res.ok || !payload.ok) {
      return {
        ok: false,
        message: payload.error?.message || `请求失败（${res.status}）`,
        status: res.status,
        code: payload.error?.code
      }
    }
    return { ok: true, data: payload.data as T }
  } catch {
    return { ok: false, message: '网络连接异常，请稍后再试', status: 0 }
  }
}

export function readLocalExtraFavorites(): FavoriteRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_EXTRA_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeLocalExtraFavorites(items: FavoriteRecord[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_FAVORITES_EXTRA_KEY, JSON.stringify(items))
  } catch {
    // ignore storage quota errors
  }
}

export function readLocalPromptIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITE_PROMPTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function readLocalProgress(): Record<string, ProgressRecord> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(LOCAL_PROGRESS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function writeLocalProgress(map: Record<string, ProgressRecord>): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_PROGRESS_KEY, JSON.stringify(map))
  } catch {
    // ignore
  }
}

export function readLocalHistory(): HistoryRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeLocalHistory(items: HistoryRecord[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(items.slice(0, 40)))
  } catch {
    // ignore
  }
}

export function isHistoryRecordingEnabled(): boolean {
  if (typeof window === 'undefined') return true
  try {
    return localStorage.getItem(LOCAL_HISTORY_ENABLED_KEY) !== 'false'
  } catch {
    return true
  }
}

export function setHistoryRecordingEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LOCAL_HISTORY_ENABLED_KEY, enabled ? 'true' : 'false')
  } catch {
    // ignore
  }
}

export async function refreshCloudFavorites(): Promise<void> {
  if (!currentUser.value) {
    cloudFavorites.value = []
    return
  }
  const res = await apiRequest<{ items: FavoriteRecord[] }>('/api/favorites')
  if (res.ok) {
    cloudFavorites.value = res.data.items
  }
}

export async function refreshCloudProgress(): Promise<void> {
  if (!currentUser.value) {
    cloudProgress.value = {}
    return
  }
  const res = await apiRequest<{ items: ProgressRecord[] }>('/api/progress')
  if (res.ok) {
    const next: Record<string, ProgressRecord> = {}
    for (const item of res.data.items) {
      next[item.article_id] = item
    }
    cloudProgress.value = next
  }
}

export async function refreshSession(force = false): Promise<SessionUser | null> {
  if (typeof window === 'undefined') return null
  if (inflightMe && !force) return inflightMe

  inflightMe = (async () => {
    const res = await apiRequest<{
      user: SessionUser | null
      turnstileEnabled: boolean
      turnstileSiteKey?: string
      inviteRequired?: boolean
    }>('/api/auth/me')
    authLoaded.value = true
    if (res.ok) {
      currentUser.value = res.data.user
      turnstileEnabled.value = res.data.turnstileEnabled
      turnstileSiteKey.value = res.data.turnstileSiteKey || ''
      inviteRequired.value = Boolean(res.data.inviteRequired)
      if (res.data.user) {
        await Promise.all([refreshCloudFavorites(), refreshCloudProgress()])
      } else {
        cloudFavorites.value = []
        cloudProgress.value = {}
      }
      return res.data.user
    }
    currentUser.value = null
    return null
  })()

  try {
    return await inflightMe
  } finally {
    inflightMe = null
  }
}

export async function logoutSession(): Promise<boolean> {
  const res = await apiRequest<{ loggedOut: boolean }>('/api/auth/logout', {
    method: 'POST',
    body: '{}'
  })
  if (res.ok) {
    currentUser.value = null
    cloudFavorites.value = []
    cloudProgress.value = {}
    return true
  }
  return false
}

export function getLocalPendingMergeCount(): number {
  const promptIds = readLocalPromptIds()
  const extras = readLocalExtraFavorites()
  const prog = Object.keys(readLocalProgress())
  return promptIds.length + extras.length + prog.length
}

export async function mergeLocalDataToCloud(): Promise<{ ok: boolean; message: string }> {
  if (!currentUser.value) {
    return { ok: false, message: '请先登录' }
  }
  const promptIds = readLocalPromptIds().map((id) => ({
    resourceType: 'prompt',
    resourceId: id,
    title: `提示词 #${id}`,
    url: `/prompts/square?prompt=${encodeURIComponent(id)}`
  }))
  const extras = readLocalExtraFavorites().map((item) => ({
    resourceType: item.resource_type,
    resourceId: item.resource_id,
    title: item.title,
    url: item.url
  }))
  const allFavs = [...promptIds, ...extras]
  if (allFavs.length > 0) {
    const favRes = await apiRequest<{ mergedCount: number; items: FavoriteRecord[] }>(
      '/api/favorites/merge',
      {
        method: 'POST',
        body: JSON.stringify({ items: allFavs })
      }
    )
    if (!favRes.ok) return { ok: false, message: favRes.message }
    cloudFavorites.value = favRes.data.items
  }

  const localProg = Object.values(readLocalProgress()).map((p) => ({
    articleId: p.article_id,
    status: p.status
  }))
  if (localProg.length > 0) {
    const progRes = await apiRequest<{ items: ProgressRecord[] }>('/api/progress/merge', {
      method: 'POST',
      body: JSON.stringify({ items: localProg })
    })
    if (!progRes.ok) return { ok: false, message: progRes.message }
    const next: Record<string, ProgressRecord> = {}
    for (const item of progRes.data.items) next[item.article_id] = item
    cloudProgress.value = next
  }

  return { ok: true, message: '本地收藏与学习进度已安全合并到云端账户（本地备份已保留）' }
}

export function useSession() {
  return {
    user: currentUser,
    authLoaded,
    turnstileEnabled,
    turnstileSiteKey,
    inviteRequired,
    cloudFavorites,
    cloudProgress,
    refreshSession,
    refreshCloudFavorites,
    refreshCloudProgress,
    logoutSession,
    mergeLocalDataToCloud
  }
}
