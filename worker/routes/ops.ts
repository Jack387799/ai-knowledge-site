import type { Env } from '../types'
import { jsonErr, jsonOk, readJsonBody } from '../types'
import { getAuthUser, requireAdmin } from '../lib/auth'
import { checkRateLimit, getClientIp } from '../lib/security'

const METRIC_TYPES = new Set(['page_view', 'tool_view', 'prompt_copy', 'edu_run'])

export async function handleHealth(env: Env): Promise<Response> {
  try {
    await env.DB.prepare('SELECT 1 AS ok').first()
    return jsonOk({
      status: 'healthy',
      database: 'd1-connected',
      timestamp: new Date().toISOString()
    })
  } catch {
    return jsonErr('数据库连接异常', 503, 'DB_UNAVAILABLE')
  }
}

export async function handleAnalyticsHit(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const limit = await checkRateLimit(env.DB, `hit:${ip}`, 60, 60)
  if (!limit.allowed) {
    return jsonOk({ recorded: false, throttled: true })
  }

  const body = await readJsonBody<{ metricType?: unknown; targetKey?: unknown }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const metricType = typeof body.metricType === 'string' ? body.metricType.trim() : ''
  const targetKey = typeof body.targetKey === 'string' ? body.targetKey.trim().slice(0, 120) : ''
  if (!METRIC_TYPES.has(metricType) || !targetKey) {
    return jsonErr('无效的统计参数', 400, 'INVALID_METRIC')
  }

  const day = new Date().toISOString().slice(0, 10)
  await env.DB.prepare(
    `INSERT INTO analytics_daily (day, metric_type, target_key, hits)
     VALUES (?, ?, ?, 1)
     ON CONFLICT(day, metric_type, target_key)
     DO UPDATE SET hits = analytics_daily.hits + 1`
  )
    .bind(day, metricType, targetKey)
    .run()

  return jsonOk({ recorded: true })
}

export async function handleSubmitFeedback(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const limit = await checkRateLimit(env.DB, `fb:${ip}`, 5, 300)
  if (!limit.allowed) {
    return jsonErr('提交反馈过于频繁，请稍后再试', 429, 'RATE_LIMITED')
  }

  const body = await readJsonBody<{
    category?: unknown
    content?: unknown
    pageUrl?: unknown
  }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const category = typeof body.category === 'string' ? body.category.trim().slice(0, 32) : 'general'
  const content = typeof body.content === 'string' ? body.content.trim().slice(0, 1000) : ''
  const pageUrl = typeof body.pageUrl === 'string' ? body.pageUrl.trim().slice(0, 200) : ''
  if (content.length < 4) {
    return jsonErr('反馈内容至少需要 4 个字符', 400, 'CONTENT_TOO_SHORT')
  }

  const user = await getAuthUser(request, env)
  const nowIso = new Date().toISOString()

  await env.DB.prepare(
    `INSERT INTO feedback_submissions (user_id, category, content, page_url, status, created_at)
     VALUES (?, ?, ?, ?, 'open', ?)`
  )
    .bind(user?.id ?? null, category || 'general', content, pageUrl, nowIso)
    .run()

  return jsonOk({ submitted: true }, 201)
}

export async function handleAdminStats(request: Request, env: Env): Promise<Response> {
  const auth = await requireAdmin(request, env)
  if ('response' in auth) return auth.response

  const [
    usersTotal,
    activeUsers,
    favoritesTotal,
    completedTotal,
    viewsTotal,
    topArticles,
    topTools,
    topPrompts,
    recentUsers,
    feedbackList,
    auditLogs
  ] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS c FROM users').first<{ c: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS c FROM users WHERE status = 'active'").first<{ c: number }>(),
    env.DB.prepare('SELECT COUNT(*) AS c FROM favorites').first<{ c: number }>(),
    env.DB.prepare(
      "SELECT COUNT(*) AS c FROM learning_progress WHERE status = 'completed'"
    ).first<{ c: number }>(),
    env.DB.prepare(
      "SELECT COALESCE(SUM(hits), 0) AS s FROM analytics_daily WHERE metric_type = 'page_view'"
    ).first<{ s: number }>(),
    env.DB.prepare(
      `SELECT target_key, SUM(hits) AS total
       FROM analytics_daily WHERE metric_type = 'page_view'
       GROUP BY target_key ORDER BY total DESC LIMIT 8`
    ).all(),
    env.DB.prepare(
      `SELECT target_key, SUM(hits) AS total
       FROM analytics_daily WHERE metric_type = 'tool_view'
       GROUP BY target_key ORDER BY total DESC LIMIT 8`
    ).all(),
    env.DB.prepare(
      `SELECT target_key, SUM(hits) AS total
       FROM analytics_daily WHERE metric_type = 'prompt_copy'
       GROUP BY target_key ORDER BY total DESC LIMIT 8`
    ).all(),
    env.DB.prepare(
      `SELECT id, email, display_name, role, status, created_at
       FROM users ORDER BY created_at DESC LIMIT 30`
    ).all(),
    env.DB.prepare(
      `SELECT id, user_id, category, content, page_url, status, created_at
       FROM feedback_submissions ORDER BY created_at DESC LIMIT 30`
    ).all(),
    env.DB.prepare(
      `SELECT id, admin_user_id, action, target_type, target_id, detail, created_at
       FROM admin_audit_logs ORDER BY created_at DESC LIMIT 30`
    ).all()
  ])

  return jsonOk({
    summary: {
      usersTotal: usersTotal?.c ?? 0,
      activeUsers: activeUsers?.c ?? 0,
      favoritesTotal: favoritesTotal?.c ?? 0,
      completedArticlesTotal: completedTotal?.c ?? 0,
      pageViewsTotal: viewsTotal?.s ?? 0
    },
    topArticles: topArticles.results ?? [],
    topTools: topTools.results ?? [],
    topPrompts: topPrompts.results ?? [],
    users: recentUsers.results ?? [],
    feedback: feedbackList.results ?? [],
    auditLogs: auditLogs.results ?? []
  })
}

export async function handleAdminUpdateUser(
  request: Request,
  env: Env,
  targetUserId: string
): Promise<Response> {
  const auth = await requireAdmin(request, env)
  if ('response' in auth) return auth.response

  if (targetUserId === auth.user.id) {
    return jsonErr('不能禁用当前正在使用的管理员自身账号', 400, 'CANNOT_MODIFY_SELF')
  }

  const body = await readJsonBody<{ status?: unknown }>(request)
  const status = typeof body?.status === 'string' ? body.status.trim() : ''
  if (status !== 'active' && status !== 'disabled') {
    return jsonErr('无效的用户状态', 400, 'INVALID_STATUS')
  }

  const nowIso = new Date().toISOString()
  const res = await env.DB.prepare('UPDATE users SET status = ?, updated_at = ? WHERE id = ?')
    .bind(status, nowIso, targetUserId)
    .run()

  if ((res.meta?.changes ?? 0) === 0) {
    return jsonErr('用户不存在', 404, 'NOT_FOUND')
  }

  if (status === 'disabled') {
    await env.DB.prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
      .bind(nowIso, targetUserId)
      .run()
  }

  await env.DB.prepare(
    `INSERT INTO admin_audit_logs (admin_user_id, action, target_type, target_id, detail, created_at)
     VALUES (?, 'update_user_status', 'user', ?, ?, ?)`
  )
    .bind(auth.user.id, targetUserId, `status -> ${status}`, nowIso)
    .run()

  return jsonOk({ updated: true, status })
}

export async function handleAdminUpdateFeedback(
  request: Request,
  env: Env,
  feedbackIdRaw: string
): Promise<Response> {
  const auth = await requireAdmin(request, env)
  if ('response' in auth) return auth.response

  const feedbackId = Number(feedbackIdRaw)
  if (!Number.isInteger(feedbackId) || feedbackId <= 0) {
    return jsonErr('无效的反馈 ID', 400, 'INVALID_ID')
  }

  const body = await readJsonBody<{ status?: unknown }>(request)
  const status = typeof body?.status === 'string' ? body.status.trim() : ''
  if (status !== 'open' && status !== 'resolved') {
    return jsonErr('无效的反馈状态', 400, 'INVALID_STATUS')
  }

  const res = await env.DB.prepare('UPDATE feedback_submissions SET status = ? WHERE id = ?')
    .bind(status, feedbackId)
    .run()
  if ((res.meta?.changes ?? 0) === 0) {
    return jsonErr('反馈记录不存在', 404, 'NOT_FOUND')
  }

  await env.DB.prepare(
    `INSERT INTO admin_audit_logs (admin_user_id, action, target_type, target_id, detail, created_at)
     VALUES (?, 'update_feedback_status', 'feedback', ?, ?, ?)`
  )
    .bind(auth.user.id, String(feedbackId), `status -> ${status}`, new Date().toISOString())
    .run()

  return jsonOk({ updated: true, status })
}
