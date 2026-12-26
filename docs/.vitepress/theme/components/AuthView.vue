<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vitepress'
import { apiRequest, getLocalPendingMergeCount, useSession } from '../lib/api'

const router = useRouter()
const { user, refreshSession, mergeLocalDataToCloud } = useSession()

const mode = ref<'login' | 'register'>('login')
const email = ref('')
const password = ref('')
const displayName = ref('')
const inviteCode = ref('')
const loading = ref(false)
const errorMsg = ref('')
const successMsg = ref('')

async function submit() {
  errorMsg.value = ''
  successMsg.value = ''

  const trimmedEmail = email.value.trim()
  if (!trimmedEmail || !trimmedEmail.includes('@')) {
    errorMsg.value = '请输入有效的邮箱地址'
    return
  }
  if (password.value.length < 8) {
    errorMsg.value = '密码至少需要 8 位字符'
    return
  }

  loading.value = true
  try {
    const endpoint = mode.value === 'login' ? '/api/auth/login' : '/api/auth/register'
    const payload =
      mode.value === 'login'
        ? { email: trimmedEmail, password: password.value }
        : {
            email: trimmedEmail,
            password: password.value,
            displayName: displayName.value.trim(),
            inviteCode: inviteCode.value.trim()
          }

    const res = await apiRequest<{ user: { displayName: string } }>(endpoint, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    if (!res.ok) {
      errorMsg.value = res.message
      return
    }

    await refreshSession(true)

    const pendingCount = getLocalPendingMergeCount()
    if (pendingCount > 0) {
      await mergeLocalDataToCloud()
    }

    successMsg.value =
      mode.value === 'login'
        ? `欢迎回来，${res.data.user.displayName}`
        : `注册成功，欢迎加入 XP Studio AI，${res.data.user.displayName}`

    setTimeout(() => {
      router.go('/account/')
    }, 350)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const existing = await refreshSession()
  if (existing) {
    router.go('/account/')
    return
  }
  const params = new URLSearchParams(window.location.search)
  const invite = params.get('invite')
  if (invite) {
    mode.value = 'register'
    inviteCode.value = invite.trim()
  }
})
</script>

<template>
  <div class="xp-auth-shell">
    <div class="xp-auth-card">
      <div class="xp-auth-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="mode === 'login'"
          class="xp-auth-tab"
          :class="{ active: mode === 'login' }"
          @click="mode = 'login'; errorMsg = ''"
        >
          登录账户
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="mode === 'register'"
          class="xp-auth-tab"
          :class="{ active: mode === 'register' }"
          @click="mode = 'register'; errorMsg = ''"
        >
          注册新账号
        </button>
      </div>

      <h1 class="xp-auth-title">
        {{ mode === 'login' ? '登录 XP Studio AI' : '创建学习账户' }}
      </h1>
      <p class="xp-auth-sub">
        {{
          mode === 'login'
            ? '登录后可跨设备同步工具/提示词收藏、文章学习进度、阅读历史与数学实验笔记。'
            : '不强制注册也可免费阅读全站内容；注册后支持云端同步与个人学习计划管理。'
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

        <div class="xp-field">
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

        <div v-if="mode === 'register'" class="xp-field">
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

        <div class="xp-field">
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

        <div v-if="errorMsg" class="xp-auth-alert error" role="alert">{{ errorMsg }}</div>
        <div v-if="successMsg" class="xp-auth-alert ok" role="status">{{ successMsg }}</div>

        <button type="submit" class="xp-auth-submit" :disabled="loading">
          {{ loading ? '提交中...' : mode === 'login' ? '立即登录' : '注册并登录' }}
        </button>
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
