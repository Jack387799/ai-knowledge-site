import type { Env } from '../types'

export interface SendEmailPayload {
  to: string
  subject: string
  html: string
  text: string
}

export interface SendEmailResult {
  ok: boolean
  provider: 'resend' | 'local-test' | 'unconfigured'
  error?: string
}

export async function sendTransactionalEmail(
  env: Env,
  payload: SendEmailPayload
): Promise<SendEmailResult> {
  const apiKey = (env.RESEND_API_KEY || '').trim()
  const from = (env.EMAIL_FROM || 'XP Studio AI <noreply@mail.xpstudioai.bond>').trim()

  if (!apiKey) {
    // Only allow local test capture in explicit development mode; never fake success in staging/prod
    if (env.APP_ENV === 'development' && env.LOCAL_EMAIL_TEST === 'true') {
      await env.DB.prepare(
        `INSERT INTO rate_limits (key, count, reset_at)
         VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET count = count + 1, reset_at = excluded.reset_at`
      )
        .bind(`test_outbox:${payload.to}`, Math.floor(Date.now() / 1000) + 900)
        .run()
      return { ok: true, provider: 'local-test' }
    }
    return {
      ok: false,
      provider: 'unconfigured',
      error: '邮件服务尚未配置（缺少 RESEND_API_KEY）'
    }
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text
      })
    })
    if (!res.ok) {
      const errText = await res.text().catch(() => '')
      console.error('[email-send-error]', res.status, errText.slice(0, 200))
      return { ok: false, provider: 'resend', error: '邮件发送失败，请稍后重试' }
    }
    return { ok: true, provider: 'resend' }
  } catch (err) {
    console.error('[email-fetch-error]', err instanceof Error ? err.message : 'unknown')
    return { ok: false, provider: 'resend', error: '邮件服务连接异常，请稍后重试' }
  }
}

export function buildVerifyEmailContent(verifyUrl: string): {
  subject: string
  html: string
  text: string
} {
  return {
    subject: '【XP Studio AI】请验证你的注册邮箱（15 分钟内有效）',
    text: `欢迎注册 XP Studio AI 知识库！\n\n请点击下方链接完成邮箱验证（15 分钟内有效，仅限使用一次）：\n${verifyUrl}\n\n如果这不是你的操作，请直接忽略本邮件。`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#172033;line-height:1.7;">
        <h2 style="margin:0 0 12px;color:#065f46;">验证你的 XP Studio AI 邮箱</h2>
        <p>感谢注册 XP Studio AI 学习平台。请点击下方按钮完成邮箱归属验证（<strong>15 分钟内有效，仅限使用一次</strong>）：</p>
        <p style="margin:22px 0;">
          <a href="${verifyUrl}" style="display:inline-block;padding:11px 20px;background:#065f46;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">验证邮箱地址</a>
        </p>
        <p style="font-size:13px;color:#64748b;">如果按钮无法点击，请复制以下链接到浏览器打开：<br/>${verifyUrl}</p>
        <p style="font-size:12px;color:#94a3b8;margin-top:20px;">如非本人操作，请直接忽略本邮件。</p>
      </div>
    `
  }
}

export function buildResetPasswordContent(resetUrl: string): {
  subject: string
  html: string
  text: string
} {
  return {
    subject: '【XP Studio AI】密码重置验证链接（15 分钟内有效）',
    text: `你正在申请重置 XP Studio AI 账户密码。\n\n请点击下方链接设置新密码（15 分钟内有效，仅限使用一次）：\n${resetUrl}\n\n密码重置成功后，所有旧的登录会话将自动失效。如非本人操作，请忽略本邮件。`,
    html: `
      <div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#172033;line-height:1.7;">
        <h2 style="margin:0 0 12px;color:#065f46;">重置你的 XP Studio AI 密码</h2>
        <p>我们收到了你的密码重置请求。请点击下方按钮设置新密码（<strong>15 分钟内有效，仅限使用一次</strong>）：</p>
        <p style="margin:22px 0;">
          <a href="${resetUrl}" style="display:inline-block;padding:11px 20px;background:#065f46;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600;">立即重置密码</a>
        </p>
        <p style="font-size:13px;color:#64748b;">密码重置成功后，你所有设备上的旧登录会话都会自动失效。如按钮无法点击，请复制以下链接：<br/>${resetUrl}</p>
        <p style="font-size:12px;color:#94a3b8;margin-top:20px;">如非本人操作，请直接忽略本邮件，你的账户密码不会被修改。</p>
      </div>
    `
  }
}
