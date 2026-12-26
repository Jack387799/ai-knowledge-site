<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { apiRequest, useSession } from '../lib/api'

interface StudyPlanItem {
  id: string
  course: string
  title: string
  target_date: string
  status: 'todo' | 'doing' | 'done'
  updated_at?: string
}

const LOCAL_KEY = 'xp_studio_study_plans_v1'
const { user, refreshSession } = useSession()

const items = ref<StudyPlanItem[]>([])
const course = ref('高等数学')
const title = ref('')
const targetDate = ref('')
const filterStatus = ref<'all' | 'todo' | 'doing' | 'done'>('all')
const toast = ref('')
const busy = ref(false)
const updating = ref('')
const loading = ref(true)
const loadError = ref('')

function showToast(msg: string) {
  toast.value = msg
  setTimeout(() => {
    if (toast.value === msg) toast.value = ''
  }, 2200)
}

const filteredItems = computed(() =>
  items.value.filter((item) => filterStatus.value === 'all' || item.status === filterStatus.value)
)

const doneRate = computed(() => {
  if (items.value.length === 0) return 0
  const done = items.value.filter((i) => i.status === 'done').length
  return Math.round((done / items.value.length) * 100)
})

function loadLocal(): StudyPlanItem[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function saveLocal(next: StudyPlanItem[]) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(next))
  } catch {
    showToast('无法写入本机，请保留一份任务副本')
    return false
  }
  return true
}

async function loadPlans() {
  loading.value = true
  loadError.value = ''
  const u = await refreshSession()
  if (u) {
    const res = await apiRequest<{ items: StudyPlanItem[] }>('/api/edu/plans')
    if (res.ok) items.value = res.data.items
    else loadError.value = res.message
  } else {
    items.value = loadLocal()
  }
  loading.value = false
}

async function addPlan() {
  if (busy.value || loading.value || loadError.value) return
  const t = title.value.trim()
  if (!t) {
    showToast('请输入具体学习任务名称')
    return
  }
  busy.value = true
  try {
    if (user.value) {
      const res = await apiRequest<{ item: StudyPlanItem }>('/api/edu/plans', {
        method: 'POST',
        body: JSON.stringify({
          course: course.value.trim() || '通用学习',
          title: t,
          targetDate: targetDate.value
        })
      })
      if (!res.ok) {
        showToast(res.message)
        return
      }
      items.value.unshift(res.data.item)
      showToast('已保存到云端学习计划')
    } else {
      const item: StudyPlanItem = {
        id: `local-${Date.now()}`,
        course: course.value.trim() || '通用学习',
        title: t,
        target_date: targetDate.value,
        status: 'todo',
        updated_at: new Date().toISOString()
      }
      items.value.unshift(item)
      if (saveLocal(items.value)) showToast('已保存到本机浏览器')
    }
    title.value = ''
    targetDate.value = ''
  } finally {
    busy.value = false
  }
}

async function updateStatus(item: StudyPlanItem, status: 'todo' | 'doing' | 'done') {
  if (user.value) {
    if (updating.value) return
    updating.value = item.id
    const res = await apiRequest(`/api/edu/plans/${encodeURIComponent(item.id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
    updating.value = ''
    if (!res.ok) {
      showToast(res.message)
      return
    }
  }
  item.status = status
  if (user.value || saveLocal(items.value)) showToast('任务状态已更新')
}

async function removePlan(id: string) {
  if (user.value) {
    const res = await apiRequest(`/api/edu/plans/${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (!res.ok) {
      showToast(res.message)
      return
    }
  }
  items.value = items.value.filter((i) => i.id !== id)
  if (user.value || saveLocal(items.value)) showToast('已删除任务')
}

onMounted(() => {
  const params = new URLSearchParams(window.location.search)
  course.value = params.get('course')?.slice(0, 40) || course.value
  title.value = params.get('task')?.slice(0, 120) || ''
  loadPlans()
})
</script>

<template>
  <div class="xp-plan-box">
    <div class="xp-plan-head">
      <div>
        <strong>个人学习计划管理器</strong>
        <span>{{ user ? '当前已登录：任务将实时保存至你的云端账户' : '本机计划与云端计划分开保存' }}</span>
      </div>
      <div class="xp-plan-rate">完成度：<strong>{{ doneRate }}%</strong></div>
    </div>

    <form class="xp-plan-form" @submit.prevent="addPlan">
      <input aria-label="课程" v-model="course" type="text" maxlength="40" placeholder="课程/领域（如 高等数学）" />
      <input aria-label="学习任务" v-model="title" type="text" maxlength="120" placeholder="具体学习任务（如 完成第3章导数练习）" class="grow" />
      <input v-model="targetDate" type="date" aria-label="目标日期" />
      <button type="submit" class="xp-btn-primary" :disabled="busy || loading || !!loadError">{{ busy ? '保存中…' : '添加计划' }}</button>
    </form>

    <div v-if="toast" role="status" class="xp-toast">{{ toast }}</div>

    <div class="xp-filter-tabs">
      <button type="button" :class="{ active: filterStatus === 'all' }" @click="filterStatus = 'all'">全部（{{ items.length }}）</button>
      <button type="button" :class="{ active: filterStatus === 'todo' }" @click="filterStatus = 'todo'">待开始</button>
      <button type="button" :class="{ active: filterStatus === 'doing' }" @click="filterStatus = 'doing'">进行中</button>
      <button type="button" :class="{ active: filterStatus === 'done' }" @click="filterStatus = 'done'">已完成</button>
    </div>

    <div v-if="loading" role="status" class="xp-empty">正在读取计划…</div>
    <div v-else-if="loadError" role="alert" class="xp-empty">{{ loadError }} <button @click="loadPlans">重新加载</button></div>
    <div v-else-if="filteredItems.length === 0" class="xp-empty">暂无符合条件的学习任务，先在上方添加一条吧。</div>
    <div v-else class="xp-plan-list">
      <div v-for="item in filteredItems" :key="item.id" class="xp-plan-row">
        <div class="xp-plan-info">
          <span class="xp-course-tag">{{ item.course }}</span>
          <strong :class="{ done: item.status === 'done' }">{{ item.title }}</strong>
          <span v-if="item.target_date" class="xp-date">目标：{{ item.target_date }}</span>
        </div>
        <div class="xp-plan-actions">
          <select
            :key="item.status + updating"
            :disabled="!!updating"
            :value="item.status"
            aria-label="任务状态"
            @change="updateStatus(item, ($event.target as HTMLSelectElement).value as 'todo' | 'doing' | 'done')"
          >
            <option value="todo">待开始</option>
            <option value="doing">进行中</option>
            <option value="done">已完成</option>
          </select>
          <button type="button" class="xp-btn-del" :disabled="!!updating" @click="removePlan(item.id)">删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-plan-box { margin: 20px 0; padding: 20px; border-radius: 14px; border: 1px solid var(--xp-border); background: var(--xp-surface); }
.xp-plan-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.xp-plan-head strong { display: block; font-size: 16px; color: var(--xp-text-1); }
.xp-plan-head span { font-size: 13px; color: var(--xp-text-3); }
.xp-plan-rate { font-size: 14px; color: var(--xp-brand); }
.xp-plan-form { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.xp-plan-form input { height: 40px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--xp-border); background: var(--xp-bg); color: var(--xp-text-1); font-size: 14px; }
.xp-plan-form input.grow { flex: 1; min-width: 200px; }
.xp-btn-primary { height: 40px; padding: 0 16px; border-radius: 8px; border: none; background: var(--xp-brand); color: var(--xp-brand-ink); font-weight: 600; cursor: pointer; }
.xp-filter-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
.xp-filter-tabs button { padding: 6px 12px; border-radius: 8px; border: 1px solid var(--xp-border); background: var(--xp-bg); color: var(--xp-text-2); font-size: 13px; cursor: pointer; }
.xp-filter-tabs button.active { background: var(--xp-brand); border-color: var(--xp-brand); color: var(--xp-brand-ink); }
.xp-plan-list { display: grid; gap: 10px; }
.xp-plan-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--xp-border); background: var(--xp-bg); }
.xp-plan-info { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.xp-course-tag { font-size: 12px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: var(--xp-brand-soft); color: var(--xp-brand); }
.xp-plan-info strong.done { text-decoration: line-through; color: var(--xp-text-3); }
.xp-date { font-size: 12px; color: var(--xp-text-3); }
.xp-plan-actions { display: flex; gap: 8px; align-items: center; }
.xp-plan-actions select { height: 32px; border-radius: 7px; border: 1px solid var(--xp-border); background: var(--xp-surface); color: var(--xp-text-1); padding: 0 8px; }
.xp-btn-del { padding: 5px 10px; border-radius: 7px; border: 1px solid #fecaca; background: transparent; color: #b91c1c; font-size: 12.5px; cursor: pointer; }
.xp-toast { margin-bottom: 12px; padding: 9px 12px; border-radius: 8px; background: var(--xp-brand-soft); color: var(--xp-brand); font-size: 13px; font-weight: 600; }
.xp-empty { padding: 18px; border-radius: 10px; background: var(--xp-bg); color: var(--xp-text-3); font-size: 14px; }
</style>
