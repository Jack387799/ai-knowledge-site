<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vitepress'
import { useSession } from '../lib/api'

const router = useRouter()
const { user, authLoaded, refreshSession, logoutSession } = useSession()
const menuOpen = ref(false)
const rootRef = ref<HTMLElement | null>(null)

const initial = computed(() => {
  const name = user.value?.displayName || user.value?.email || 'U'
  return name.slice(0, 1).toUpperCase()
})

function onDocClick(e: MouseEvent) {
  if (!menuOpen.value) return
  if (rootRef.value && !rootRef.value.contains(e.target as Node)) {
    menuOpen.value = false
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && menuOpen.value) {
    menuOpen.value = false
    rootRef.value?.querySelector<HTMLButtonElement>('.xp-nav-user-btn')?.focus()
  }
}

async function handleLogout() {
  menuOpen.value = false
  await logoutSession()
  if (window.location.pathname.startsWith('/account') || window.location.pathname.startsWith('/admin')) {
    router.go('/')
  }
}

function go(path: string) {
  menuOpen.value = false
  router.go(path)
}

onMounted(() => {
  refreshSession()
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="rootRef" class="xp-nav-auth">
    <a v-if="authLoaded && !user" class="xp-nav-login-btn" href="/account/login">
      登录 / 注册
    </a>

    <div v-else-if="user" class="xp-nav-user-wrap">
      <button
        type="button"
        class="xp-nav-user-btn"
        :aria-expanded="menuOpen"
        aria-haspopup="menu"
        @click="menuOpen = !menuOpen"
      >
        <span class="xp-nav-avatar">{{ initial }}</span>
        <span class="xp-nav-name">{{ user.displayName }}</span>
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
        </svg>
      </button>

      <div v-if="menuOpen" class="xp-nav-menu" role="menu">
        <div class="xp-nav-menu-head">
          <strong>{{ user.displayName }}</strong>
          <span>{{ user.email }}</span>
        </div>
        <button type="button" role="menuitem" class="xp-nav-menu-item" @click="go('/account/')">
          个人中心
        </button>
        <button type="button" role="menuitem" class="xp-nav-menu-item" @click="go('/account/?tab=favorites')">
          云端收藏
        </button>
        <button type="button" role="menuitem" class="xp-nav-menu-item" @click="go('/account/?tab=learning')">
          学习路线进度
        </button>
        <button type="button" role="menuitem" class="xp-nav-menu-item" @click="go('/edu/study-planner')">
          个人学习计划
        </button>
        <button
          v-if="user.role === 'admin'"
          type="button"
          role="menuitem"
          class="xp-nav-menu-item xp-nav-menu-admin"
          @click="go('/admin/')"
        >
          管理后台
        </button>
        <div class="xp-nav-menu-sep" />
        <button type="button" role="menuitem" class="xp-nav-menu-item xp-nav-menu-danger" @click="handleLogout">
          退出登录
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-nav-auth {
  position: relative;
  display: inline-flex;
  align-items: center;
  margin-left: 10px;
}

.xp-nav-login-btn {
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color 150ms ease, background 150ms ease;
}

.xp-nav-login-btn:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-nav-user-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 0 10px 0 4px;
  border-radius: 999px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.xp-nav-avatar {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  background: var(--xp-brand);
  color: var(--xp-brand-ink);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}

.xp-nav-name {
  max-width: 96px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.xp-nav-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 210px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
  z-index: 60;
}

.xp-nav-menu-head {
  padding: 8px 10px;
  border-bottom: 1px solid var(--xp-border);
  margin-bottom: 4px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.xp-nav-menu-head strong {
  font-size: 13.5px;
  color: var(--xp-text-1);
}

.xp-nav-menu-head span {
  font-size: 12px;
  color: var(--xp-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
}

.xp-nav-menu-item {
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--xp-text-2);
  font-size: 13.5px;
  cursor: pointer;
}

.xp-nav-menu-item:hover {
  background: var(--xp-bg);
  color: var(--xp-text-1);
}

.xp-nav-menu-admin {
  color: var(--xp-brand);
  font-weight: 600;
}

.xp-nav-menu-sep {
  height: 1px;
  margin: 4px 0;
  background: var(--xp-border);
}

.xp-nav-menu-danger {
  color: #b91c1c;
}

@media (max-width: 768px) {
  .xp-nav-name {
    display: none;
  }
}
</style>
