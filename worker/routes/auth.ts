import type { Env, UserRow } from '../types'
import { jsonErr, jsonOk, readJsonBody } from '../types'
import { getAuthUser } from '../lib/auth'
import {
  buildSessionCookie,
  checkRateLimit,
  clearSessionCookie,
  generateSessionToken,
  getClientIp,
  hashPassword,
  parseCookie,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  sha256Hex,
  verifyPassword,
  verifyTurnstile
} from '../lib/security'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

async function createSession(
  request: Request,
  env: Env,
  userId: string
): Promise<{ cookie: string; expiresAt: string }> {
  const rawToken = generateSessionToken()
  const tokenHash = await sha256Hex(rawToken)
  const now = new Date()
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString()
  const ua = (request.headers.get('User-Agent') || '').slice(0, 200)

  await env.DB.prepare(
    `INSERT INTO sessions (id, user_id, expires_at, revoked_at, user_agent, created_at)
     VALUES (?, ?, ?, NULL, ?, ?)`
  )
    .bind(tokenHash, userId, expiresAt, ua, now.toISOString())
    .run()

  return {
    cookie: buildSessionCookie(request, rawToken),
    expiresAt
  }
}

export async function handleRegister(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const limit = await checkRateLimit(env.DB, `reg:${ip}`, 10, 600)
  if (!limit.allowed) {
    return jsonErr('注册请求过于频繁，请稍后再试', 429, 'RATE_LIMITED', {
      'Retry-After': String(limit.retryAfter)
    })
  }

  const body = await readJsonBody<{
    email?: unknown
    password?: unknown
    displayName?: unknown
    inviteCode?: unknown
    turnstileToken?: unknown
  }>(request)
  if (!body) {
    return jsonErr('请求格式无效', 400, 'INVALID_JSON')
  }

  const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, body.turnstileToken, ip)
  if (!turnstileOk) {
    return jsonErr('人机校验未通过，请重试', 400, 'TURNSTILE_FAILED')
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  const rawName = typeof body.displayName === 'string' ? body.displayName.trim() : ''
  const inviteCode = typeof body.inviteCode === 'string' ? body.inviteCode.trim() : ''

  if (!EMAIL_RE.test(email) || email.length > 120) {
    return jsonErr('请输入有效的邮箱地址', 400, 'INVALID_EMAIL')
  }
  if (password.length < 8 || password.length > 72) {
    return jsonErr('密码长度需在 8 到 72 个字符之间', 400, 'INVALID_PASSWORD')
  }

  const adminList = (env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  const isProtectedAdminEmail = adminList.includes(email)
  const inviteRequired = env.REQUIRE_INVITE_CODE === 'true' || isProtectedAdminEmail

  if (inviteRequired && env.ADMIN_INVITE_CODE && env.ADMIN_INVITE_CODE.trim()) {
    const expected = env.ADMIN_INVITE_CODE.trim()
    const enc = new TextEncoder()
    const a = enc.encode(inviteCode)
    const b = enc.encode(expected)
    let match = a.length === b.length && a.length > 0
    if (match) {
      let diff = 0
      for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
      match = diff === 0
    }
    if (!match) {
      return jsonErr('当前为受限测试注册阶段，需要有效的一次性邀请码', 403, 'INVITE_REQUIRED')
    }
    const consumeKey = `invite_consumed:${await sha256Hex(expected)}`
    const used = await env.DB.prepare('SELECT key FROM rate_limits WHERE key = ? LIMIT 1')
      .bind(consumeKey)
      .first<{ key: string }>()
    if (used) {
      return jsonErr('该一次性邀请码已被使用，已失效', 403, 'INVITE_ALREADY_USED')
    }
    await env.DB.prepare('INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, 9999999999)')
      .bind(consumeKey)
      .run()
  } else if (isProtectedAdminEmail) {
    return jsonErr('管理员邮箱受保护，当前未开放直接注册', 403, 'ADMIN_EMAIL_PROTECTED')
  }

  const displayName = (rawName || email.split('@')[0] || '学习者').slice(0, 32)
  const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ? LIMIT 1')
    .bind(email)
    .first<{ id: string }>()
  if (existing) {
    return jsonErr('注册失败，请检查邮箱或直接尝试登录', 409, 'REGISTER_CONFLICT')
  }

  const userId = crypto.randomUUID()
  const passwordHash = await hashPassword(password)
  const role: 'user' = 'user'
  const nowIso = new Date().toISOString()

  await env.DB.prepare(
    `INSERT INTO users (id, email, password_hash, display_name, avatar_url, role, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, '', ?, 'active', ?, ?)`
  )
    .bind(userId, email, passwordHash, displayName, role, nowIso, nowIso)
    .run()

  const { cookie } = await createSession(request, env, userId)
  return jsonOk(
    {
      user: {
        id: userId,
        email,
        displayName,
        avatarUrl: '',
        role,
        status: 'active',
        createdAt: nowIso
      }
    },
    201,
    { 'Set-Cookie': cookie }
  )
}

export async function handleLogin(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const limit = await checkRateLimit(env.DB, `login:${ip}`, 15, 300)
  if (!limit.allowed) {
    return jsonErr('登录尝试过于频繁，请 5 分钟后再试', 429, 'RATE_LIMITED', {
      'Retry-After': String(limit.retryAfter)
    })
  }

  const body = await readJsonBody<{
    email?: unknown
    password?: unknown
    turnstileToken?: unknown
  }>(request)
  if (!body) {
    return jsonErr('请求格式无效', 400, 'INVALID_JSON')
  }

  const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, body.turnstileToken, ip)
  if (!turnstileOk) {
    return jsonErr('人机校验未通过，请重试', 400, 'TURNSTILE_FAILED')
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!EMAIL_RE.test(email) || !password || password.length > 72) {
    return jsonErr('邮箱或密码错误', 401, 'INVALID_CREDENTIALS')
  }

  const user = await env.DB.prepare(
    `SELECT id, email, password_hash, display_name, avatar_url, role, status, created_at, updated_at
     FROM users WHERE email = ? LIMIT 1`
  )
    .bind(email)
    .first<UserRow>()

  if (!user) {
    return jsonErr('邮箱或密码错误', 401, 'INVALID_CREDENTIALS')
  }

  const ok = await verifyPassword(password, user.password_hash)
  if (!ok) {
    return jsonErr('邮箱或密码错误', 401, 'INVALID_CREDENTIALS')
  }

  if (user.status !== 'active') {
    return jsonErr('账户当前不可用，请联系管理员', 403, 'ACCOUNT_DISABLED')
  }

  const { cookie } = await createSession(request, env, user.id)
  return jsonOk(
    {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        role: user.role,
        status: user.status,
        createdAt: user.created_at
      }
    },
    200,
    { 'Set-Cookie': cookie }
  )
}

export async function handleLogout(request: Request, env: Env): Promise<Response> {
  const rawToken = parseCookie(request.headers.get('Cookie'), SESSION_COOKIE_NAME)
  if (rawToken) {
    const tokenHash = await sha256Hex(rawToken)
    await env.DB.prepare('UPDATE sessions SET revoked_at = ? WHERE id = ?')
      .bind(new Date().toISOString(), tokenHash)
      .run()
  }
  return jsonOk({ loggedOut: true }, 200, {
    'Set-Cookie': clearSessionCookie(request)
  })
}

export async function handleMe(request: Request, env: Env): Promise<Response> {
  const user = await getAuthUser(request, env)
  const siteKey = (env.TURNSTILE_SITE_KEY || '').trim()
  const secretConfigured = Boolean(env.TURNSTILE_SECRET_KEY && env.TURNSTILE_SECRET_KEY.trim())
  return jsonOk({
    user,
    turnstileEnabled: Boolean(secretConfigured && siteKey),
    turnstileSiteKey: secretConfigured ? siteKey : '',
    inviteRequired: env.REQUIRE_INVITE_CODE === 'true'
  })
}
