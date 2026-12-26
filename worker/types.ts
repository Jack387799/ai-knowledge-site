export interface Env {
  DB: D1Database
  ASSETS: Fetcher
  APP_ENV?: string
  SITE_URL?: string
  ADMIN_EMAILS?: string
  ADMIN_INVITE_CODE?: string
  REQUIRE_INVITE_CODE?: string
  TURNSTILE_SITE_KEY?: string
  TURNSTILE_SECRET_KEY?: string
  RESEND_API_KEY?: string
  EMAIL_FROM?: string
  LOCAL_EMAIL_TEST?: string
}

export interface AuthUser {
  id: string
  email: string
  displayName: string
  avatarUrl: string
  role: 'user' | 'admin'
  status: 'active' | 'disabled'
  createdAt: string
}

export interface UserRow {
  id: string
  email: string
  password_hash: string
  display_name: string
  avatar_url: string
  role: 'user' | 'admin'
  status: 'active' | 'disabled'
  email_verified?: number
  created_at: string
  updated_at: string
}

export function jsonOk<T>(data: T, status = 200, headers?: HeadersInit): Response {
  const h = new Headers(headers)
  h.set('Content-Type', 'application/json; charset=utf-8')
  h.set('Cache-Control', 'no-store')
  h.set('X-Content-Type-Options', 'nosniff')
  return new Response(JSON.stringify({ ok: true, data }), { status, headers: h })
}

export function jsonErr(
  message: string,
  status = 400,
  code = 'BAD_REQUEST',
  headers?: HeadersInit
): Response {
  const h = new Headers(headers)
  h.set('Content-Type', 'application/json; charset=utf-8')
  h.set('Cache-Control', 'no-store')
  h.set('X-Content-Type-Options', 'nosniff')
  return new Response(JSON.stringify({ ok: false, error: { code, message } }), {
    status,
    headers: h
  })
}

export async function readJsonBody<T extends Record<string, unknown>>(
  request: Request
): Promise<T | null> {
  try {
    const text = await request.text()
    if (!text || text.length > 65_536) return null
    const parsed = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
    return parsed as T
  } catch {
    return null
  }
}
