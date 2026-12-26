const PBKDF2_ITERATIONS = 100_000
const SALT_BYTES = 16
const HASH_BITS = 256
export const SESSION_COOKIE_NAME = 'xp_session'
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14 // 14 days

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function fromHex(hex: string): Uint8Array | null {
  if (!/^[0-9a-f]+$/i.test(hex) || hex.length % 2 !== 0) return null
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i]
  }
  return diff === 0
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    HASH_BITS
  )
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$')
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false
  const iterations = Number(parts[1])
  if (!Number.isFinite(iterations) || iterations < 10_000 || iterations > 500_000) {
    return false
  }
  const salt = fromHex(parts[2])
  const expected = fromHex(parts[3])
  if (!salt || !expected) return false

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  )
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256'
    },
    keyMaterial,
    expected.length * 8
  )
  return constantTimeEqual(new Uint8Array(bits), expected)
}

export function generateSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input))
  return toHex(new Uint8Array(digest))
}

export function parseCookie(header: string | null, name: string): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const k = part.slice(0, idx).trim()
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return null
}

export function buildSessionCookie(request: Request, token: string): string {
  const url = new URL(request.url)
  const isHttps = url.protocol === 'https:'
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    'SameSite=Lax'
  ]
  if (isHttps) parts.push('Secure')
  return parts.join('; ')
}

export function clearSessionCookie(request: Request): string {
  const url = new URL(request.url)
  const isHttps = url.protocol === 'https:'
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'SameSite=Lax'
  ]
  if (isHttps) parts.push('Secure')
  return parts.join('; ')
}

export function verifyCsrf(request: Request): boolean {
  const method = request.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true

  const reqUrl = new URL(request.url)
  const origin = request.headers.get('Origin')
  if (origin) {
    try {
      const originUrl = new URL(origin)
      if (originUrl.origin !== reqUrl.origin) return false
    } catch {
      return false
    }
  } else {
    const referer = request.headers.get('Referer')
    if (referer) {
      try {
        const refUrl = new URL(referer)
        if (refUrl.origin !== reqUrl.origin) return false
      } catch {
        return false
      }
    }
  }

  const xrw = request.headers.get('X-Requested-With')
  const ct = request.headers.get('Content-Type') || ''
  return xrw === 'fetch' || ct.includes('application/json')
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  )
}

export async function checkRateLimit(
  db: D1Database,
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<{ allowed: boolean; retryAfter: number }> {
  const nowSec = Math.floor(Date.now() / 1000)
  const row = await db
    .prepare('SELECT count, reset_at FROM rate_limits WHERE key = ?')
    .bind(key)
    .first<{ count: number; reset_at: number }>()

  if (!row || row.reset_at <= nowSec) {
    const resetAt = nowSec + windowSeconds
    await db
      .prepare(
        'INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at'
      )
      .bind(key, resetAt)
      .run()
    return { allowed: true, retryAfter: 0 }
  }

  if (row.count >= maxRequests) {
    return { allowed: false, retryAfter: Math.max(1, row.reset_at - nowSec) }
  }

  await db
    .prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?')
    .bind(key)
    .run()
  return { allowed: true, retryAfter: 0 }
}

export async function verifyTurnstile(
  secret: string | undefined,
  token: unknown,
  ip: string
): Promise<boolean> {
  if (!secret || !secret.trim()) return true
  if (typeof token !== 'string' || !token.trim()) return false
  try {
    const form = new FormData()
    form.append('secret', secret.trim())
    form.append('response', token.trim())
    form.append('remoteip', ip)
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: form
    })
    const data = (await res.json()) as { success?: boolean; 'error-codes'?: string[] }
    if (data.success !== true) {
      console.error('[turnstile-fail]', res.status, JSON.stringify(data['error-codes'] || []))
    }
    return data.success === true
  } catch {
    return false
  }
}
