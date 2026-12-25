<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { apiRequest, useSession } from '../lib/api'

interface AdminData {
  summary: {
    usersTotal: number
    activeUsers: number
    favoritesTotal: number
    completedArticlesTotal: number
    pageViewsTotal: number
  }
  topArticles: Array<{ target_key: string; total: number }>
  topTools: Array<{ target_key: string; total: number }>
  topPrompts: Array<{ target_key: string; total: number }>
  users: Array<{
    id: string
    email: string
    display_name: string
    role: string
    status: string
    created_at: string
  }>
  feedback: Array<{
    id: number
    category: string
    content: string
    page_url: string
    status: string
    created_at: string
  }>
  auditLogs: Array<{
    id: number
    admin_user_id: string
    action: string
    target_type: string
    target_id: string
    detail: string
    created_at: string
  }>
}

const { user, authLoaded, refreshSession } = useSession()
const data = ref<AdminData | null>(null)
const errorMsg = ref('')
const loading = ref(true)
const toast = ref('')

function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => {
    if (toast.value === msg) toast.value = ''
  }, 2400)
}

async function loadStats() {
  loading.value = true
  errorMsg.value = ''
  try {
    await refreshSession()
    const res = await apiRequest<AdminData>('/api/admin/stats')
    if (!res.ok) {
      errorMsg.value = res.message
      data.value = null
      return
    }
    data.value = res.data
  } finally {
    loading.value = false
  }
}

async function toggleUserStatus(targetId: string, currentStatus: string) {
  const next = currentStatus === 'active' ? 'disabled' : 'active'
  const res = await apiRequest(`/api/admin/users/${encodeURIComponent(targetId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: next })
  })
  if (!res.ok) {
    showToast(res.message)
    return
  }
  showToast(`用户状态已更新为 ${next}`)
  await loadStats()
}

async function toggleFeedbackStatus(id: number, currentStatus: string) {
  const next = currentStatus === 'open' ? 'resolved' : 'open'
  const res = await apiRequest(`/api/admin/feedback/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: next })
  })
  if (!res.ok) {
    showToast(res.message)
    return
  }
  showToast('反馈状态已更新')
  await loadStats()
}

onMounted(loadStats)
</script>

<template>
  <div class="xp-admin-shell">
    <div v-if="loading" class="xp-admin-card">正在校验管理员权限并加载真实数据...</div>

    <div v-else-if="authLoaded && (!user || user.role !== 'admin')" class="xp-admin-card">
      <h1>管理后台（受保护）</h1>
      <p>{{ errorMsg || '当前账户没有管理员权限，仅服务端验证通过的管理员可查看后台数据。' }}</p>
      <a class="xp-btn" href="/account/">返回个人中心</a>
    </div>

    <div v-else-if="errorMsg" class="xp-admin-card">
      <h1>管理后台</h1>
      <p>{{ errorMsg }}</p>
    </div>

    <div v-else-if="data" class="xp-admin-wrap">
      <div class="xp-admin-head">
        <div>
          <h1>XP Studio AI 管理后台</h1>
          <p>所有指标均直接读取 D1 真实记录，不混入虚构数字。</p>
        </div>
        <button type="button" class="xp-btn" @click="loadStats">刷新数据</button>
      </div>

      <div v-if="toast" class="xp-toast">{{ toast }}</div>

      <div class="xp-stat-grid">
        <div class="xp-stat-card"><span>注册用户总数</span><strong>{{ data.summary.usersTotal }}</strong></div>
        <div class="xp-stat-card"><span>正常活跃账户</span><strong>{{ data.summary.activeUsers }}</strong></div>
        <div class="xp-stat-card"><span>累计云端收藏</span><strong>{{ data.summary.favoritesTotal }}</strong></div>
        <div class="xp-stat-card"><span>累计完成文章</span><strong>{{ data.summary.completedArticlesTotal }}</strong></div>
        <div class="xp-stat-card"><span>统计访问次（PV）</span><strong>{{ data.summary.pageViewsTotal }}</strong></div>
      </div>

      <div class="xp-two-col">
        <div class="xp-admin-card">
          <h2>热门文章浏览（PV）</h2>
          <p v-if="data.topArticles.length === 0" class="xp-muted">暂无记录</p>
          <ul v-else class="xp-rank-list">
            <li v-for="a in data.topArticles" :key="a.target_key">
              <span>{{ a.target_key }}</span>
              <strong>{{ a.total }}</strong>
            </li>
          </ul>
        </div>
        <div class="xp-admin-card">
          <h2>热门工具 / 提示词操作</h2>
          <p v-if="data.topTools.length === 0 && data.topPrompts.length === 0" class="xp-muted">暂无记录</p>
          <ul v-else class="xp-rank-list">
            <li v-for="t in data.topTools" :key="'t-' + t.target_key">
              <span>[工具] {{ t.target_key }}</span>
              <strong>{{ t.total }}</strong>
            </li>
            <li v-for="p in data.topPrompts" :key="'p-' + p.target_key">
              <span>[提示词] {{ p.target_key }}</span>
              <strong>{{ p.total }}</strong>
            </li>
          </ul>
        </div>
      </div>

      <div class="xp-admin-card">
        <h2>用户列表与状态管理</h2>
        <div class="xp-table-wrap">
          <table>
            <thead>
              <tr>
                <th>昵称</th>
                <th>邮箱</th>
                <th>角色</th>
                <th>状态</th>
                <th>注册时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in data.users" :key="u.id">
                <td>{{ u.display_name }}</td>
                <td>{{ u.email }}</td>
                <td>{{ u.role }}</td>
                <td>{{ u.status }}</td>
                <td>{{ u.created_at.slice(0, 10) }}</td>
                <td>
                  <button
                    v-if="u.id !== user?.id"
                    type="button"
                    class="xp-btn-sm"
                    @click="toggleUserStatus(u.id, u.status)"
                  >
                    {{ u.status === 'active' ? '禁用' : '恢复' }}
                  </button>
                  <span v-else class="xp-muted">当前账号</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="xp-admin-card">
        <h2>用户反馈（{{ data.feedback.length }}）</h2>
        <p v-if="data.feedback.length === 0" class="xp-muted">暂无用户反馈</p>
        <div v-else class="xp-list">
          <div v-for="f in data.feedback" :key="f.id" class="xp-item-row">
            <div>
              <strong>[{{ f.category }}]</strong> {{ f.content }}
              <div class="xp-muted">{{ f.page_url || '-' }} · {{ f.created_at.slice(0, 16).replace('T', ' ') }}</div>
            </div>
            <button type="button" class="xp-btn-sm" @click="toggleFeedbackStatus(f.id, f.status)">
              {{ f.status === 'open' ? '标记已处理' : '已处理 ✓' }}
            </button>
          </div>
        </div>
      </div>

      <div class="xp-admin-card">
        <h2>管理员操作审计日志</h2>
        <p v-if="data.auditLogs.length === 0" class="xp-muted">暂无审计记录</p>
        <ul v-else class="xp-rank-list">
          <li v-for="log in data.auditLogs" :key="log.id">
            <span>{{ log.action }} · {{ log.target_type }}:{{ log.target_id }}（{{ log.detail }}）</span>
            <span class="xp-muted">{{ log.created_at.slice(0, 16).replace('T', ' ') }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-admin-shell { max-width: 1100px; margin: 24px auto 48px; padding: 0 16px; }
.xp-admin-wrap { display: grid; gap: 18px; }
.xp-admin-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.xp-admin-head p { margin: 4px 0 0 !important; color: var(--xp-text-3); font-size: 13.5px !important; }
.xp-admin-card { padding: 20px; border-radius: 14px; border: 1px solid var(--xp-border); background: var(--xp-surface); }
.xp-stat-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }
.xp-stat-card { padding: 14px 16px; border-radius: 12px; border: 1px solid var(--xp-border); background: var(--xp-surface); }
.xp-stat-card span { display: block; font-size: 12.5px; color: var(--xp-text-3); }
.xp-stat-card strong { display: block; margin-top: 6px; font-size: 24px; color: var(--xp-text-1); }
.xp-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.xp-rank-list { list-style: none; padding: 0; margin: 10px 0 0; display: grid; gap: 8px; }
.xp-rank-list li { display: flex; justify-content: space-between; gap: 8px; font-size: 13.5px; padding-bottom: 6px; border-bottom: 1px dashed var(--xp-border); }
.xp-table-wrap { overflow-x: auto; }
.xp-list { display: grid; gap: 10px; margin-top: 10px; }
.xp-item-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 10px; background: var(--xp-bg); border: 1px solid var(--xp-border); }
.xp-btn { padding: 8px 14px; border-radius: 8px; border: none; background: var(--xp-brand); color: var(--xp-brand-ink); font-size: 13.5px; font-weight: 600; cursor: pointer; text-decoration: none; }
.xp-btn-sm { padding: 5px 10px; border-radius: 7px; border: 1px solid var(--xp-border); background: var(--xp-bg); color: var(--xp-text-1); font-size: 12.5px; cursor: pointer; }
.xp-toast { padding: 10px 14px; border-radius: 10px; background: var(--xp-brand-soft); color: var(--xp-brand); font-weight: 600; font-size: 13.5px; }
.xp-muted { color: var(--xp-text-3); font-size: 12.5px; }
@media (max-width: 860px) {
  .xp-stat-grid { grid-template-columns: repeat(2, 1fr); }
  .xp-two-col { grid-template-columns: 1fr; }
}
</style>
