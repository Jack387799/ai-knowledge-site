import type { Env } from '../types'
import { jsonErr, jsonOk, readJsonBody } from '../types'
import { requireUser } from '../lib/auth'

const RESOURCE_TYPES = new Set(['tool', 'prompt', 'article', 'project', 'edu'])
const PROGRESS_STATUSES = new Set(['not_started', 'in_progress', 'completed', 'review'])

function sanitizeUrl(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  const s = raw.trim()
  if (!s) return ''
  if (s.startsWith('/') || s.startsWith('https://')) return s.slice(0, 240)
  return ''
}

export async function handleGetFavorites(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const url = new URL(request.url)
  const typeFilter = url.searchParams.get('type')
  if (typeFilter && !RESOURCE_TYPES.has(typeFilter)) {
    return jsonErr('无效的收藏类型筛选', 400, 'INVALID_TYPE')
  }

  const stmt = typeFilter
    ? env.DB.prepare(
        `SELECT id, resource_type, resource_id, title, url, created_at
         FROM favorites WHERE user_id = ? AND resource_type = ? ORDER BY created_at DESC`
      ).bind(auth.user.id, typeFilter)
    : env.DB.prepare(
        `SELECT id, resource_type, resource_id, title, url, created_at
         FROM favorites WHERE user_id = ? ORDER BY created_at DESC`
      ).bind(auth.user.id)

  const res = await stmt.all()
  return jsonOk({ items: res.results ?? [] })
}

export async function handleAddFavorite(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{
    resourceType?: unknown
    resourceId?: unknown
    title?: unknown
    url?: unknown
  }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const resourceType = typeof body.resourceType === 'string' ? body.resourceType.trim() : ''
  const resourceId = typeof body.resourceId === 'string' ? body.resourceId.trim() : ''
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : ''
  const safeUrl = sanitizeUrl(body.url)

  if (!RESOURCE_TYPES.has(resourceType)) {
    return jsonErr('不支持的收藏类型', 400, 'INVALID_TYPE')
  }
  if (!resourceId || resourceId.length > 120) {
    return jsonErr('无效的资源标识', 400, 'INVALID_RESOURCE_ID')
  }

  const nowIso = new Date().toISOString()
  await env.DB.prepare(
    `INSERT INTO favorites (user_id, resource_type, resource_id, title, url, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, resource_type, resource_id)
     DO UPDATE SET title = CASE WHEN excluded.title != '' THEN excluded.title ELSE favorites.title END,
                   url = CASE WHEN excluded.url != '' THEN excluded.url ELSE favorites.url END`
  )
    .bind(auth.user.id, resourceType, resourceId, title, safeUrl, nowIso)
    .run()

  const row = await env.DB.prepare(
    `SELECT id, resource_type, resource_id, title, url, created_at
     FROM favorites WHERE user_id = ? AND resource_type = ? AND resource_id = ? LIMIT 1`
  )
    .bind(auth.user.id, resourceType, resourceId)
    .first()

  return jsonOk({ item: row }, 201)
}

export async function handleMergeFavorites(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{ items?: unknown }>(request)
  if (!body || !Array.isArray(body.items)) {
    return jsonErr('请提供需要合并的收藏列表', 400, 'INVALID_ITEMS')
  }

  const slice = body.items.slice(0, 200)
  const nowIso = new Date().toISOString()
  let merged = 0

  for (const raw of slice) {
    if (!raw || typeof raw !== 'object') continue
    const rec = raw as Record<string, unknown>
    const rt = typeof rec.resourceType === 'string' ? rec.resourceType.trim() : ''
    const rid = typeof rec.resourceId === 'string' ? rec.resourceId.trim() : ''
    if (!RESOURCE_TYPES.has(rt) || !rid || rid.length > 120) continue
    const title = typeof rec.title === 'string' ? rec.title.trim().slice(0, 120) : ''
    const safeUrl = sanitizeUrl(rec.url)

    await env.DB.prepare(
      `INSERT OR IGNORE INTO favorites (user_id, resource_type, resource_id, title, url, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(auth.user.id, rt, rid, title, safeUrl, nowIso)
      .run()
    merged++
  }

  const all = await env.DB.prepare(
    `SELECT id, resource_type, resource_id, title, url, created_at
     FROM favorites WHERE user_id = ? ORDER BY created_at DESC`
  )
    .bind(auth.user.id)
    .all()

  return jsonOk({ mergedCount: merged, items: all.results ?? [] })
}

export async function handleDeleteFavorite(
  request: Request,
  env: Env,
  idOrKey: string
): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const numId = Number(idOrKey)
  if (Number.isInteger(numId) && numId > 0) {
    const res = await env.DB.prepare('DELETE FROM favorites WHERE id = ? AND user_id = ?')
      .bind(numId, auth.user.id)
      .run()
    if ((res.meta?.changes ?? 0) === 0) {
      return jsonErr('未找到该收藏或无权操作', 404, 'NOT_FOUND')
    }
    return jsonOk({ deleted: true })
  }

  const url = new URL(request.url)
  const resourceType = url.searchParams.get('type') || ''
  const resourceId = decodeURIComponent(idOrKey)
  if (!RESOURCE_TYPES.has(resourceType) || !resourceId) {
    return jsonErr('无效的收藏标识', 400, 'INVALID_ID')
  }

  await env.DB.prepare(
    'DELETE FROM favorites WHERE user_id = ? AND resource_type = ? AND resource_id = ?'
  )
    .bind(auth.user.id, resourceType, resourceId)
    .run()
  return jsonOk({ deleted: true })
}

export async function handleGetProgress(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const res = await env.DB.prepare(
    `SELECT article_id, status, completed_at, updated_at
     FROM learning_progress WHERE user_id = ? ORDER BY updated_at DESC`
  )
    .bind(auth.user.id)
    .all()

  return jsonOk({ items: res.results ?? [] })
}

export async function handlePutProgress(
  request: Request,
  env: Env,
  rawArticleId: string
): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const articleId = decodeURIComponent(rawArticleId).trim()
  if (!articleId || articleId.length > 160) {
    return jsonErr('无效的文章标识', 400, 'INVALID_ARTICLE_ID')
  }

  const body = await readJsonBody<{ status?: unknown }>(request)
  const status = typeof body?.status === 'string' ? body.status.trim() : ''
  if (!PROGRESS_STATUSES.has(status)) {
    return jsonErr('无效的学习状态', 400, 'INVALID_STATUS')
  }

  const nowIso = new Date().toISOString()
  const completedAt = status === 'completed' ? nowIso : null

  await env.DB.prepare(
    `INSERT INTO learning_progress (user_id, article_id, status, completed_at, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, article_id)
     DO UPDATE SET status = excluded.status,
                   completed_at = CASE WHEN excluded.status = 'completed' THEN COALESCE(learning_progress.completed_at, excluded.completed_at) ELSE NULL END,
                   updated_at = excluded.updated_at`
  )
    .bind(auth.user.id, articleId, status, completedAt, nowIso)
    .run()

  return jsonOk({
    item: {
      article_id: articleId,
      status,
      completed_at: completedAt,
      updated_at: nowIso
    }
  })
}

export async function handleMergeProgress(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{ items?: unknown }>(request)
  if (!body || !Array.isArray(body.items)) {
    return jsonErr('请提供学习进度列表', 400, 'INVALID_ITEMS')
  }

  const nowIso = new Date().toISOString()
  for (const raw of body.items.slice(0, 200)) {
    if (!raw || typeof raw !== 'object') continue
    const rec = raw as Record<string, unknown>
    const aid = typeof rec.articleId === 'string' ? rec.articleId.trim() : ''
    const status = typeof rec.status === 'string' ? rec.status.trim() : ''
    if (!aid || aid.length > 160 || !PROGRESS_STATUSES.has(status)) continue

    await env.DB.prepare(
      `INSERT OR IGNORE INTO learning_progress (user_id, article_id, status, completed_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`
    )
      .bind(auth.user.id, aid, status, status === 'completed' ? nowIso : null, nowIso)
      .run()
  }

  const all = await env.DB.prepare(
    `SELECT article_id, status, completed_at, updated_at
     FROM learning_progress WHERE user_id = ? ORDER BY updated_at DESC`
  )
    .bind(auth.user.id)
    .all()

  return jsonOk({ items: all.results ?? [] })
}

export async function handleGetHistory(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const res = await env.DB.prepare(
    `SELECT article_id, title, url, last_read_at, reading_position
     FROM reading_history WHERE user_id = ? ORDER BY last_read_at DESC LIMIT 50`
  )
    .bind(auth.user.id)
    .all()

  return jsonOk({ items: res.results ?? [] })
}

export async function handlePostHistory(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{
    articleId?: unknown
    title?: unknown
    url?: unknown
    readingPosition?: unknown
  }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const articleId = typeof body.articleId === 'string' ? body.articleId.trim() : ''
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : ''
  const safeUrl = sanitizeUrl(body.url)
  const posRaw = typeof body.readingPosition === 'number' ? body.readingPosition : 0
  const readingPosition = Math.max(0, Math.min(100, Math.round(posRaw)))

  if (!articleId || articleId.length > 160) {
    return jsonErr('无效的文章标识', 400, 'INVALID_ARTICLE_ID')
  }

  const nowIso = new Date().toISOString()
  await env.DB.prepare(
    `INSERT INTO reading_history (user_id, article_id, title, url, last_read_at, reading_position)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id, article_id)
     DO UPDATE SET title = CASE WHEN excluded.title != '' THEN excluded.title ELSE reading_history.title END,
                   url = CASE WHEN excluded.url != '' THEN excluded.url ELSE reading_history.url END,
                   last_read_at = excluded.last_read_at,
                   reading_position = excluded.reading_position`
  )
    .bind(auth.user.id, articleId, title, safeUrl, nowIso, readingPosition)
    .run()

  return jsonOk({ saved: true })
}

export async function handleDeleteHistory(
  request: Request,
  env: Env,
  rawArticleId?: string
): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  if (rawArticleId) {
    const articleId = decodeURIComponent(rawArticleId).trim()
    await env.DB.prepare('DELETE FROM reading_history WHERE user_id = ? AND article_id = ?')
      .bind(auth.user.id, articleId)
      .run()
    return jsonOk({ deleted: true })
  }

  await env.DB.prepare('DELETE FROM reading_history WHERE user_id = ?')
    .bind(auth.user.id)
    .run()
  return jsonOk({ cleared: true })
}
