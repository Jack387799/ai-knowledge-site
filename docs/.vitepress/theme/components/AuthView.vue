<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vitepress'
import { apiRequest, getLocalPendingMergeCount, useSession } from '../lib/api'

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string
          theme?: 'light' | 'dark' | 'auto'
          callback: (token: string) => void
          'expired-callback'?: () => void
          'error-callback'?: () => void
        }
      ) => string
      reset: (widgetId?: string) => void
      remove: (widgetId?: string) => void
    }
  }
}

const router = useRouter()
const {
  turnstileEnabled,
  turnstileSiteKey,
  inviteRequired,
  refreshSession,
  mergeLocalDataToCloud
} = useSession()

type AuthMode = 'login' | 'register' | 'forgot' | 'reset'
const mode = ref<AuthMode>('login')
const email = ref('')
const password = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const displayName = ref('')
const inviteCode = ref('')
const resetToken = ref('')
const turnstileToken = ref('')
const turnstileEl = ref<HTMLElement | null>(null)
let turnstileWidgetId: string | undefined
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')
const showResendBtn = ref(false)

let turnstileScriptPromise: Promise<void> | null = null

function loadTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.turnstile) return Promise.resolve()
  if (turnstileScriptPromise) return turnstileScriptPromise

  turnstileScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-xp-turnstile]')
    if (existing) {
      if (window.turnstile) {
        resolve()
        return
      }
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => {
          turnstileScriptPromise = null
          reject(new Error('load failed'))
        },
        { once: true }
      )
      return
    }
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.defer = true
    script.dataset.xpTurnstile = '1'
    script.onload = () => resolve()
    script.onerror = () => {
      turnstileScriptPromise = null
      script.remove()
      reject(new Error('load failed'))
    }
    document.head.appendChild(script)
  })
  return turnstileScriptPromise
}

async function mountTurnstile() {
  if (!turnstileEnabled.value || !turnstileSiteKey.value) return
  await nextTick()
  if (!turnstileEl.value) return
  try {
    await loadTurnstileScript()
    if (!window.turnstile || !turnstileEl.value) return
    if (turnstileWidgetId) {
      window.turnstile.remove(turnstileWidgetId)
      turnstileWidgetId = undefined
    }
    turnstileToken.value = ''
    const isDark = document.documentElement.classList.contains('dark')
    turnstileWidgetId = window.turnstile.render(turnstileEl.value, {
      sitekey: turnstileSiteKey.value,
      theme: isDark ? 'dark' : 'light',
      callback: (token: string) => {
        turnstileToken.value = token
      },
      'expired-callback': () => {
        turnstileToken.value = ''
      },
      'error-callback': () => {
        turnstileToken.value = ''
      }
    })
  } catch {
    errorMsg.value = '人机验证组件加载失败，请刷新页面重试'
  }
}

function resetTurnstileWidget() {
  if (typeof window !== 'undefined' && window.turnstile && turnstileWidgetId) {
    window.turnstile.reset(turnstileWidgetId)
    turnstileToken.value = ''
  }
}

watch([turnstileEnabled, turnstileSiteKey, mode], () => {
  if (turnstileEnabled.value && turnstileSiteKey.value) {
    mountTurnstile()
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined' && window.turnstile && turnstileWidgetId) {
    window.turnstile.remove(turnstileWidgetId)
  }
})

function switchMode(next: AuthMode) {
  mode.value = next
  errorMsg.value = ''
  successMsg.value = ''
  showResendBtn.value = false
}

async function verifyEmailToken(token: string) {
  loading.value = true
  errorMsg.value = ''
  successMsg.value = ''
  try {
    const res = await apiRequest<{ verified: boolean; user: { displayName: string } | null }>(
      '/api/auth/verify-email',
      {
        method: 'POST',
        body: JSON.stringify({ token })
      }
    )
    if (!res.ok) {
      errorMsg.value = res.message
      return
    }
    await refreshSession(true)
    if (getLocalPendingMergeCount() > 0) {
      await mergeLocalDataToCloud()
    }
    successMsg.value = '邮箱验证成功！正在进入个人学习中心...'
    setTimeout(() => router.go('/account/'), 600)
  } finally {
    loading.value = false
  }
}

async function resendVerification() {
  errorMsg.value = ''
  successMsg.value = ''
  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    errorMsg.value = '请先在上方填写需要重发验证邮件的邮箱地址'
    return
  }
  if (turnstileEnabled.value && !turnstileToken.value) {
    errorMsg.value = '请先完成下方人机安全验证'
    return
  }
  loading.value = true
  try {
    const res = await apiRequest<{ message: string }>('/api/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({
        email: trimmedEmail,
        turnstileToken: turnstileToken.value
      })
    })
    resetTurnstileWidget()
    if (!res.ok) {
      errorMsg.value = res.message
      return
    }
    successMsg.value = res.data.message
    showResendBtn.value = false
  } finally {
    loading.value = false
  }
}

async function submit() {
  errorMsg.value = ''
  successMsg.value = ''
  showResendBtn.value = false

  if (mode.value === 'reset') {
    if (newPassword.value.length < 8) {
      errorMsg.value = '新密码至少需要 8 位字符'
      return
    }
    if (newPassword.value !== confirmPassword.value) {
      errorMsg.value = '两次输入的新密码不一致'
      return
    }
    if (turnstileEnabled.value && !turnstileToken.value) {
      errorMsg.value = '请先完成下方人机安全验证'
      return
    }
    loading.value = true
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: resetToken.value,
          newPassword: newPassword.value,
          turnstileToken: turnstileToken.value
        })
      })
      resetTurnstileWidget()
      if (!res.ok) {
        errorMsg.value = res.message
        return
      }
      successMsg.value = res.data.message
      newPassword.value = ''
      confirmPassword.value = ''
      setTimeout(() => switchMode('login'), 1200)
    } finally {
      loading.value = false
    }
    return
  }

  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    errorMsg.value = '请输入有效的邮箱地址'
    return
  }

  if (mode.value === 'forgot') {
    if (turnstileEnabled.value && !turnstileToken.value) {
      errorMsg.value = '请先完成下方人机安全验证'
      return
    }
    loading.value = true
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({
          email: trimmedEmail,
          turnstileToken: turnstileToken.value
        })
      })
      resetTurnstileWidget()
      if (!res.ok) {
        errorMsg.value = res.message
        return
      }
      successMsg.value = res.data.message
    } finally {
      loading.value = false
    }
    return
  }

  if (password.value.length < 8) {
    errorMsg.value = '密码至少需要 8 位字符'
    return
  }
  if (turnstileEnabled.value && !turnstileToken.value) {
    errorMsg.value = '请先完成下方人机安全验证'
    return
  }

  loading.value = true
  try {
    const endpoint = mode.value === 'login' ? '/api/auth/login' : '/api/auth/register'
    const payload =
      mode.value === 'login'
        ? {
            email: trimmedEmail,
            password: password.value,
            turnstileToken: turnstileToken.value
          }
        : {
            email: trimmedEmail,
            password: password.value,
            displayName: displayName.value.trim(),
            inviteCode: inviteCode.value.trim(),
            turnstileToken: turnstileToken.value
          }

    const res = await apiRequest<{
      user?: { displayName: string }
      needsVerification?: boolean
      message?: string
    }>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      errorMsg.value = res.message
      if (res.code === 'EMAIL_NOT_VERIFIED') {
        showResendBtn.value = true
      }
      resetTurnstileWidget()
      return
    }

    if (res.data.needsVerification) {
      resetTurnstileWidget()
      successMsg.value =
        res.data.message || '验证邮件已发送，请在 15 分钟内点击邮件里的链接完成验证。'
      showResendBtn.value = true
      return
    }

    await refreshSession(true)
    if (getLocalPendingMergeCount() > 0) {
      await mergeLocalDataToCloud()
    }

    successMsg.value = `欢迎回来，${res.data.user?.displayName || '同学'}`
    setTimeout(() => router.go('/account/'), 350)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const params = new URLSearchParams(window.location.search)
  const vToken = params.get('verify_token')
  const rToken = params.get('reset_token')
  const invite = params.get('invite')

  await refreshSession()

  if (vToken) {
    await verifyEmailToken(vToken.trim())
    return
  }
  if (rToken) {
    mode.value = 'reset'
    resetToken.value = rToken.trim()
    return
  }

  const existing = await refreshSession()
  if (existing) {
    router.go('/account/')
    return
  }
  if (invite) {
    mode.value = 'register'
    inviteCode.value = invite.trim()
  }
  if (turnstileEnabled.value && turnstileSiteKey.value) {
    mountTurnstile()
  }
})
</script>

<template>
  <div class="xp-auth-shell">
    <div class="xp-auth-card">
      <div v-if="mode === 'login' || mode === 'register'" class="xp-auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="mode === 'login'"
          class="xp-auth-tab"
          :class="{ active: mode === 'login' }"
          @click="switchMode('login')"
        >
          登录账户
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="mode === 'register'"
          class="xp-auth-tab"
          :class="{ active: mode === 'register' }"
          @click="switchMode('register')"
        >
          注册新账号
        </button>
      </div>

      <h1 class="xp-auth-title">
        {{
          mode === 'login'
            ? '登录 XP Studio AI'
            : mode === 'register'
              ? '创建学习账户'
              : mode === 'forgot'
                ? '找回 / 重置密码'
                : '设置新密码'
        }}
      </h1>
      <p class="xp-auth-sub">
        {{
          mode === 'login'
            ? '公开教程可直接阅读。登录会合并本机收藏和学习进度，之后可跨设备查看云端记录。'
            : mode === 'register'
              ? '注册后将向你的邮箱发送一次性验证链接（15 分钟内有效），验证后即可登录。'
              : mode === 'forgot'
                ? '输入你的注册邮箱，我们会发送一次性密码重置链接（15 分钟内有效）。'
                : '请输入你的新密码（8～72 位），重置后所有旧登录会话将自动失效。'
        }}
      </p>

      <form class="xp-auth-form" @submit.prevent="submit">
        <div v-if="mode === 'register'" class="xp-field">
          <label for="xp-auth-name">昵称（选填）</label>
          <input
            id="xp-auth-name"
            v-model="displayName"
            type="text"
            maxlength="32"
            placeholder="例如：小鹏同学"
            autocomplete="nickname"
          />
        </div>

        <div v-if="mode === 'register' && inviteRequired" class="xp-field">
          <label for="xp-auth-invite">注册邀请码（内测/管理员注册必填）</label>
          <input
            id="xp-auth-invite"
            v-model="inviteCode"
            type="text"
            maxlength="64"
            placeholder="测试阶段请输入一次性邀请码"
            autocomplete="off"
          />
        </div>

        <div v-if="mode !== 'reset'" class="xp-field">
          <label for="xp-auth-email">邮箱</label>
          <input
            id="xp-auth-email"
            v-model="email"
            type="email"
            required
            maxlength="120"
            placeholder="name@example.com"
            autocomplete="email"
          />
        </div>

        <div v-if="mode === 'login' || mode === 'register'" class="xp-field">
          <label for="xp-auth-pass">密码（8～72 位）</label>
          <input
            id="xp-auth-pass"
            v-model="password"
            type="password"
            required
            minlength="8"
            maxlength="72"
            placeholder="至少 8 位字符"
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
          />
        </div>

        <template v-if="mode === 'reset'">
          <div class="xp-field">
            <label for="xp-auth-new-pass">新密码（8～72 位）</label>
            <input
              id="xp-auth-new-pass"
              v-model="newPassword"
              type="password"
              required
              minlength="8"
              maxlength="72"
              placeholder="至少 8 位字符"
              autocomplete="new-password"
            />
          </div>
          <div class="xp-field">
            <label for="xp-auth-confirm-pass">确认新密码</label>
            <input
              id="xp-auth-confirm-pass"
              v-model="confirmPassword"
              type="password"
              required
              minlength="8"
              maxlength="72"
              placeholder="再次输入新密码"
              autocomplete="new-password"
            />
          </div>
        </template>

        <div v-if="turnstileEnabled" class="xp-turnstile-wrap">
          <div ref="turnstileEl" />
        </div>

        <div v-if="errorMsg" class="xp-auth-alert error" role="alert">{{ errorMsg }}</div>
        <div v-if="successMsg" class="xp-auth-alert ok" role="status">{{ successMsg }}</div>

        <button type="submit" class="xp-auth-submit" :disabled="loading">
          {{
            loading
              ? '处理中...'
              : mode === 'login'
                ? '立即登录'
                : mode === 'register'
                  ? '发送验证邮件并注册'
                  : mode === 'forgot'
                    ? '发送重置密码邮件'
                    : '确认重置密码'
          }}
        </button>

        <div class="xp-auth-links">
          <button
            v-if="mode === 'login'"
            type="button"
            class="xp-link-btn"
            @click="switchMode('forgot')"
          >
            忘记密码？
          </button>
          <button
            v-if="mode === 'forgot' || mode === 'reset'"
            type="button"
            class="xp-link-btn"
            @click="switchMode('login')"
          >
            ← 返回登录
          </button>
          <button
            v-if="showResendBtn"
            type="button"
            class="xp-link-btn"
            :disabled="loading"
            @click="resendVerification"
          >
            重新发送验证邮件
          </button>
        </div>
      </form>

      <p class="xp-auth-foot">
        登录或注册即表示你已了解本站仅收集必要的邮箱与学习记录，不会收集真实姓名、学号或身份证号。查看
        <a href="/resources/privacy">隐私与数据说明</a>。
      </p>
    </div>
  </div>
</template>

<style scoped>
.xp-auth-shell {
  max-width: 440px;
  margin: 36px auto;
  padding: 0 16px;
}

.xp-auth-card {
  padding: 26px 24px;
  border-radius: 16px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 4px;
  border-radius: 10px;
  background: var(--xp-bg);
  margin-bottom: 18px;
}

.xp-auth-tab {
  padding: 8px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--xp-text-2);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.xp-auth-tab.active {
  background: var(--xp-surface);
  color: var(--xp-brand);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.xp-auth-title {
  margin: 0 0 6px !important;
  font-size: 24px !important;
  border: none !important;
  padding: 0 !important;
}

.xp-auth-sub {
  margin: 0 0 18px !important;
  font-size: 14px !important;
  line-height: 1.6 !important;
  color: var(--xp-text-3);
}

.xp-auth-form {
  display: grid;
  gap: 14px;
}

.xp-field {
  display: grid;
  gap: 6px;
}

.xp-field label {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-field input {
  width: 100%;
  height: 42px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-1);
  font-size: 15px;
}

.xp-field input:focus {
  outline: 2px solid var(--xp-brand);
  outline-offset: 1px;
}

.xp-turnstile-wrap {
  min-height: 65px;
  display: flex;
  align-items: center;
}

.xp-auth-alert {
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 13.5px;
  line-height: 1.5;
}

.xp-auth-alert.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
}

.xp-auth-alert.ok {
  background: var(--xp-brand-soft);
  border: 1px solid var(--xp-brand);
  color: var(--xp-brand);
}

.xp-auth-submit {
  height: 44px;
  border-radius: 10px;
  border: none;
  background: var(--xp-brand);
  color: var(--xp-brand-ink);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}

.xp-auth-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.xp-auth-links {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.xp-link-btn {
  padding: 2px 0;
  border: none;
  background: transparent;
  color: var(--xp-brand);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.xp-link-btn:hover {
  text-decoration: underline;
}

.xp-auth-foot {
  margin: 16px 0 0 !important;
  font-size: 12.5px !important;
  line-height: 1.6 !important;
  color: var(--xp-text-3);
}

.xp-auth-foot a {
  color: var(--xp-brand);
}
</style>
