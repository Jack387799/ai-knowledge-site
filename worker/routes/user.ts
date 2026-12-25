import type { Env } from '../types'
import { jsonErr, jsonOk, readJsonBody } from '../types'
import { requireUser } from '../lib/auth'
import { clearSessionCookie, verifyPassword } from '../lib/security'

export async function handleGetProfile(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response
  const userId = auth.user.id

  const [favCount, completedCount, reviewCount, historyCount, planCount, expCount] =
    await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS c FROM favorites WHERE user_id = ?')
        .bind(userId)
        .first<{ c: number }>(),
      env.DB.prepare(
        "SELECT COUNT(*) AS c FROM learning_progress WHERE user_id = ? AND status = 'completed'"
      )
        .bind(userId)
        .first<{ c: number }>(),
      env.DB.prepare(
        "SELECT COUNT(*) AS c FROM learning_progress WHERE user_id = ? AND status = 'review'"
      )
        .bind(userId)
        .first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) AS c FROM reading_history WHERE user_id = ?')
        .bind(userId)
        .first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) AS c FROM study_plans WHERE user_id = ?')
        .bind(userId)
        .first<{ c: number }>(),
      env.DB.prepare('SELECT COUNT(*) AS c FROM math_experiments WHERE user_id = ?')
        .bind(userId)
        .first<{ c: number }>()
    ])

  return jsonOk({
    user: auth.user,
    stats: {
      favoritesCount: favCount?.c ?? 0,
      completedCount: completedCount?.c ?? 0,
      reviewCount: reviewCount?.c ?? 0,
      historyCount: historyCount?.c ?? 0,
      studyPlansCount: planCount?.c ?? 0,
      experimentsCount: expCount?.c ?? 0
    }
  })
}

export async function handlePatchProfile(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{ displayName?: unknown; avatarUrl?: unknown }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const displayName =
    typeof body.displayName === 'string' ? body.displayName.trim() : auth.user.displayName
  if (!displayName || displayName.length > 32) {
    return jsonErr('昵称长度需在 1 到 32 个字符之间', 400, 'INVALID_NAME')
  }

  let avatarUrl = auth.user.avatarUrl
  if (typeof body.avatarUrl === 'string') {
    const trimmed = body.avatarUrl.trim()
    if (
      trimmed &&
      !trimmed.startsWith('https://') &&
      !trimmed.startsWith('/')
    ) {
      return jsonErr('头像链接仅支持站内路径或 https 地址', 400, 'INVALID_AVATAR')
    }
    avatarUrl = trimmed.slice(0, 240)
  }

  const nowIso = new Date().toISOString()
  await env.DB.prepare(
    'UPDATE users SET display_name = ?, avatar_url = ?, updated_at = ? WHERE id = ?'
  )
    .bind(displayName, avatarUrl, nowIso, auth.user.id)
    .run()

  return jsonOk({
    user: {
      ...auth.user,
      displayName,
      avatarUrl
    }
  })
}

export async function handleDeleteAccount(request: Request, env: Env): Promise<Response> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth.response

  const body = await readJsonBody<{ password?: unknown }>(request)
  const password = typeof body?.password === 'string' ? body.password : ''
  if (!password) {
    return jsonErr('请输入当前密码以确认注销账户', 400, 'PASSWORD_REQUIRED')
  }

  const row = await env.DB.prepare('SELECT password_hash FROM users WHERE id = ? LIMIT 1')
    .bind(auth.user.id)
    .first<{ password_hash: string }>()
  if (!row || !(await verifyPassword(password, row.password_hash))) {
    return jsonErr('密码验证失败，无法注销账户', 403, 'INVALID_PASSWORD')
  }

  await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(auth.user.id).run()
  return jsonOk({ deleted: true }, 200, {
    'Set-Cookie': clearSessionCookie(request)
  })
}
