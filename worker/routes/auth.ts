import type { Env, UserRow } from '../types'
import { jsonErr, jsonOk, readJsonBody } from '../types'
import { getAuthUser } from '../lib/auth'
import {
  buildResetPasswordContent,
  buildVerifyEmailContent,
  sendTransactionalEmail
} from '../lib/email'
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
const EMAIL_TOKEN_TTL_MS = 15 * 60 * 1000 // 15 minutes

function isEmailServiceReady(env: Env): boolean {
  return Boolean(
    (env.RESEND_API_KEY && env.RESEND_API_KEY.trim()) ||
      (env.APP_ENV === 'development' && env.LOCAL_EMAIL_TEST === 'true')
  )
}

function getBaseOrigin(request: Request, env: Env): string {
  const host = (request.headers.get('Host') || '').trim()
  if (host.startsWith('127.0.0.1') || host.startsWith('localhost')) {
    return `http://${host}`
  }
  const origin = new URL(request.url).origin
  if (origin.startsWith('http://127.0.0.1') || origin.startsWith('http://localhost')) {
    return origin
  }
  return (env.SITE_URL || origin).replace(/\/$/, '')
}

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

async function issueEmailToken(
  env: Env,
  userId: string,
  email: string,
  purpose: 'verify_email' | 'reset_password'
): Promise<string> {
  const now = new Date()
  const nowIso = now.toISOString()
  const expiresAt = new Date(now.getTime() + EMAIL_TOKEN_TTL_MS).toISOString()

  // Invalidate any prior unused tokens for same user + purpose
  await env.DB.prepare(
    'UPDATE email_tokens SET used_at = ? WHERE user_id = ? AND purpose = ? AND used_at IS NULL'
  )
    .bind(nowIso, userId, purpose)
    .run()

  const rawToken = generateSessionToken()
  const tokenHash = await sha256Hex(rawToken)
  const tokenId = crypto.randomUUID()

  await env.DB.prepare(
    `INSERT INTO email_tokens (id, user_id, email, purpose, token_hash, expires_at, used_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, NULL, ?)`
  )
    .bind(tokenId, userId, email, purpose, tokenHash, expiresAt, nowIso)
    .run()

  return rawToken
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

  if (!isEmailServiceReady(env)) {
    return jsonErr('邮箱验证服务尚未配置，暂不支持新用户注册', 503, 'EMAIL_NOT_CONFIGURED')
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

  const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ? LIMIT 1')
    .bind(email)
    .first<{ id: string }>()

  // Anti-enumeration: do not reveal whether the email is already registered
  const genericMsg =
    '如果该邮箱符合注册条件，我们已向其发送验证邮件，请在 15 分钟内点击链接完成验证。'

  if (existing) {
    return jsonOk({ needsVerification: true, message: genericMsg }, 200)
  }

  const displayName = (rawName || email.split('@')[0] || '学习者').slice(0, 32)
  const userId = crypto.randomUUID()
  const passwordHash = await hashPassword(password)
  const nowIso = new Date().toISOString()

  await env.DB.prepare(
    `INSERT INTO users (id, email, password_hash, display_name, avatar_url, role, status, email_verified, created_at, updated_at)
     VALUES (?, ?, ?, ?, '', 'user', 'active', 0, ?, ?)`
  )
    .bind(userId, email, passwordHash, displayName, nowIso, nowIso)
    .run()

  const rawToken = await issueEmailToken(env, userId, email, 'verify_email')
  const verifyUrl = `${getBaseOrigin(request, env)}/account/login?verify_token=${encodeURIComponent(rawToken)}`
  const mail = buildVerifyEmailContent(verifyUrl)
  const sent = await sendTransactionalEmail(env, { to: email, ...mail })
  if (!sent.ok) {
    await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(userId).run()
    return jsonErr(sent.error || '验证邮件发送失败，请稍后重试', 502, 'EMAIL_SEND_FAILED')
  }

  return jsonOk({ needsVerification: true, message: genericMsg }, 201)
}

export async function handleVerifyEmail(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const limit = await checkRateLimit(env.DB, `verify:${ip}`, 20, 600)
  if (!limit.allowed) {
    return jsonErr('验证请求过于频繁，请稍后再试', 429, 'RATE_LIMITED')
  }

  const body = await readJsonBody<{ token?: unknown }>(request)
  const rawToken = typeof body?.token === 'string' ? body.token.trim() : ''
  if (!rawToken || rawToken.length < 16) {
    return jsonErr('验证链接无效或已过期', 400, 'INVALID_TOKEN')
  }

  const tokenHash = await sha256Hex(rawToken)
  const nowIso = new Date().toISOString()

  const tokenRow = await env.DB.prepare(
    `SELECT id, user_id, email
     FROM email_tokens
     WHERE token_hash = ? AND purpose = 'verify_email' AND used_at IS NULL AND expires_at > ?
     LIMIT 1`
  )
    .bind(tokenHash, nowIso)
    .first<{ id: string; user_id: string; email: string }>()

  if (!tokenRow) {
    return jsonErr('验证链接无效、已过期或已被使用，请重新发送验证邮件', 400, 'TOKEN_EXPIRED_OR_USED')
  }

  // Atomic one-time consumption
  const consumeRes = await env.DB.prepare(
    'UPDATE email_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL'
  )
    .bind(nowIso, tokenRow.id)
    .run()

  if ((consumeRes.meta?.changes ?? 0) !== 1) {
    return jsonErr('验证链接已被使用', 400, 'TOKEN_EXPIRED_OR_USED')
  }

  await env.DB.prepare('UPDATE users SET email_verified = 1, updated_at = ? WHERE id = ?')
    .bind(nowIso, tokenRow.user_id)
    .run()

  const user = await env.DB.prepare(
    `SELECT id, email, display_name, avatar_url, role, status, created_at
     FROM users WHERE id = ? AND status = 'active' LIMIT 1`
  )
    .bind(tokenRow.user_id)
    .first<{
      id: string
      email: string
      display_name: string
      avatar_url: string
      role: 'user' | 'admin'
      status: 'active' | 'disabled'
      created_at: string
    }>()

  if (!user) {
    return jsonOk({ verified: true, user: null })
  }

  const { cookie } = await createSession(request, env, user.id)
  return jsonOk(
    {
      verified: true,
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

export async function handleResendVerification(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const ipLimit = await checkRateLimit(env.DB, `resend:${ip}`, 5, 900)
  if (!ipLimit.allowed) {
    return jsonErr('发送过于频繁，请 15 分钟后再试', 429, 'RATE_LIMITED')
  }

  const body = await readJsonBody<{ email?: unknown; turnstileToken?: unknown }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, body.turnstileToken, ip)
  if (!turnstileOk) {
    return jsonErr('人机校验未通过，请重试', 400, 'TURNSTILE_FAILED')
  }

  if (!isEmailServiceReady(env)) {
    return jsonErr('邮件服务尚未配置', 503, 'EMAIL_NOT_CONFIGURED')
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!EMAIL_RE.test(email)) {
    return jsonErr('请输入有效的邮箱地址', 400, 'INVALID_EMAIL')
  }

  const emailHash = await sha256Hex(email)
  const emailLimit = await checkRateLimit(env.DB, `resend_e:${emailHash}`, 3, 900)
  if (!emailLimit.allowed) {
    return jsonErr('该邮箱发送验证过于频繁，请稍后再试', 429, 'RATE_LIMITED')
  }

  const genericMsg = '如果该邮箱已注册且尚未验证，新的验证邮件已发送，请在 15 分钟内查收。'
  const user = await env.DB.prepare(
    'SELECT id, email_verified, status FROM users WHERE email = ? LIMIT 1'
  )
    .bind(email)
    .first<{ id: string; email_verified: number; status: string }>()

  if (user && user.status === 'active' && user.email_verified !== 1) {
    const rawToken = await issueEmailToken(env, user.id, email, 'verify_email')
    const verifyUrl = `${getBaseOrigin(request, env)}/account/login?verify_token=${encodeURIComponent(rawToken)}`
    const mail = buildVerifyEmailContent(verifyUrl)
    await sendTransactionalEmail(env, { to: email, ...mail })
  }

  return jsonOk({ sent: true, message: genericMsg })
}

export async function handleForgotPassword(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const ipLimit = await checkRateLimit(env.DB, `forgot:${ip}`, 5, 900)
  if (!ipLimit.allowed) {
    return jsonErr('密码重置请求过于频繁，请 15 分钟后再试', 429, 'RATE_LIMITED')
  }

  const body = await readJsonBody<{ email?: unknown; turnstileToken?: unknown }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, body.turnstileToken, ip)
  if (!turnstileOk) {
    return jsonErr('人机校验未通过，请重试', 400, 'TURNSTILE_FAILED')
  }

  if (!isEmailServiceReady(env)) {
    return jsonErr('邮件服务尚未配置，暂无法发送重置邮件', 503, 'EMAIL_NOT_CONFIGURED')
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!EMAIL_RE.test(email)) {
    return jsonErr('请输入有效的邮箱地址', 400, 'INVALID_EMAIL')
  }

  const emailHash = await sha256Hex(email)
  const emailLimit = await checkRateLimit(env.DB, `forgot_e:${emailHash}`, 3, 900)
  if (!emailLimit.allowed) {
    return jsonErr('该邮箱请求过于频繁，请 15 分钟后再试', 429, 'RATE_LIMITED')
  }

  const genericMsg = '如果该邮箱已注册且状态正常，密码重置邮件已发送（15 分钟内有效）。'
  const user = await env.DB.prepare('SELECT id, status FROM users WHERE email = ? LIMIT 1')
    .bind(email)
    .first<{ id: string; status: string }>()

  if (user && user.status === 'active') {
    const rawToken = await issueEmailToken(env, user.id, email, 'reset_password')
    const resetUrl = `${getBaseOrigin(request, env)}/account/login?reset_token=${encodeURIComponent(rawToken)}`
    const mail = buildResetPasswordContent(resetUrl)
    await sendTransactionalEmail(env, { to: email, ...mail })
  }

  return jsonOk({ sent: true, message: genericMsg })
}

export async function handleResetPassword(request: Request, env: Env): Promise<Response> {
  const ip = getClientIp(request)
  const limit = await checkRateLimit(env.DB, `reset:${ip}`, 10, 900)
  if (!limit.allowed) {
    return jsonErr('操作过于频繁，请稍后再试', 429, 'RATE_LIMITED')
  }

  const body = await readJsonBody<{
    token?: unknown
    newPassword?: unknown
    turnstileToken?: unknown
  }>(request)
  if (!body) return jsonErr('请求格式无效', 400, 'INVALID_JSON')

  const turnstileOk = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, body.turnstileToken, ip)
  if (!turnstileOk) {
    return jsonErr('人机校验未通过，请重试', 400, 'TURNSTILE_FAILED')
  }

  const rawToken = typeof body.token === 'string' ? body.token.trim() : ''
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''

  if (!rawToken || rawToken.length < 16) {
    return jsonErr('重置链接无效或已过期', 400, 'INVALID_TOKEN')
  }
  if (newPassword.length < 8 || newPassword.length > 72) {
    return jsonErr('新密码长度需在 8 到 72 个字符之间', 400, 'INVALID_PASSWORD')
  }

  const tokenHash = await sha256Hex(rawToken)
  const nowIso = new Date().toISOString()

  const tokenRow = await env.DB.prepare(
    `SELECT id, user_id
     FROM email_tokens
     WHERE token_hash = ? AND purpose = 'reset_password' AND used_at IS NULL AND expires_at > ?
     LIMIT 1`
  )
    .bind(tokenHash, nowIso)
    .first<{ id: string; user_id: string }>()

  if (!tokenRow) {
    return jsonErr('重置链接无效、已超过 15 分钟有效期或已被使用', 400, 'TOKEN_EXPIRED_OR_USED')
  }

  const consumeRes = await env.DB.prepare(
    'UPDATE email_tokens SET used_at = ? WHERE id = ? AND used_at IS NULL'
  )
    .bind(nowIso, tokenRow.id)
    .run()

  if ((consumeRes.meta?.changes ?? 0) !== 1) {
    return jsonErr('重置链接已被使用', 400, 'TOKEN_EXPIRED_OR_USED')
  }

  const newHash = await hashPassword(newPassword)
  await env.DB.prepare(
    'UPDATE users SET password_hash = ?, email_verified = 1, updated_at = ? WHERE id = ?'
  )
    .bind(newHash, nowIso, tokenRow.user_id)
    .run()

  // Revoke ALL existing login sessions for security
  await env.DB.prepare(
    'UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL'
  )
    .bind(nowIso, tokenRow.user_id)
    .run()

  return jsonOk(
    {
      reset: true,
      message: '密码已重置，所有旧登录会话已失效，请使用新密码登录。'
    },
    200,
    { 'Set-Cookie': clearSessionCookie(request) }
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
    `SELECT id, email, password_hash, display_name, avatar_url, role, status, email_verified, created_at, updated_at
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

  if ((user.email_verified ?? 0) !== 1) {
    return jsonErr('该邮箱尚未完成验证，请先查收验证邮件或点击下方重新发送', 403, 'EMAIL_NOT_VERIFIED')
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
    inviteRequired: env.REQUIRE_INVITE_CODE === 'true',
    emailConfigured: isEmailServiceReady(env)
  })
}
