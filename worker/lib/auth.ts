import type { AuthUser, Env } from '../types'
import { jsonErr } from '../types'
import { parseCookie, SESSION_COOKIE_NAME, sha256Hex } from './security'

export async function getAuthUser(request: Request, env: Env): Promise<AuthUser | null> {
  const rawToken = parseCookie(request.headers.get('Cookie'), SESSION_COOKIE_NAME)
  if (!rawToken || rawToken.length < 16) return null

  const tokenHash = await sha256Hex(rawToken)
  const nowIso = new Date().toISOString()

  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.display_name, u.avatar_url, u.role, u.status, u.created_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.id = ?
       AND s.revoked_at IS NULL
       AND s.expires_at > ?
       AND u.status = 'active'
       AND u.email_verified = 1
     LIMIT 1`
  )
    .bind(tokenHash, nowIso)
    .first<{
      id: string
      email: string
      display_name: string
      avatar_url: string
      role: 'user' | 'admin'
      status: 'active' | 'disabled'
      created_at: string
    }>()

  if (!row) return null

  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    role: row.role,
    status: row.status,
    createdAt: row.created_at
  }
}

export async function requireUser(
  request: Request,
  env: Env
): Promise<{ user: AuthUser } | { response: Response }> {
  const user = await getAuthUser(request, env)
  if (!user) {
    return { response: jsonErr('请先登录后再操作', 401, 'UNAUTHORIZED') }
  }
  return { user }
}

function isEmailInAdminAllowlist(email: string, env: Env): boolean {
  if (!env.ADMIN_EMAILS) return false
  const allowed = env.ADMIN_EMAILS.split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean)
  return allowed.includes(email.toLowerCase())
}

export async function requireAdmin(
  request: Request,
  env: Env
): Promise<{ user: AuthUser } | { response: Response }> {
  const auth = await requireUser(request, env)
  if ('response' in auth) return auth
  if (auth.user.role !== 'admin' || !isEmailInAdminAllowlist(auth.user.email, env)) {
    return { response: jsonErr('仅管理员可访问此接口', 403, 'FORBIDDEN') }
  }
  return auth
}
