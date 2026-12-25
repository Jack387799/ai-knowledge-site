<script setup lang="ts">
import { ref } from 'vue'
import { apiRequest } from '../lib/api'

const category = ref('内容纠错')
const content = ref('')
const statusMsg = ref('')
const isError = ref(false)
const busy = ref(false)

async function submit() {
  statusMsg.value = ''
  isError.value = false
  if (content.value.trim().length < 4) {
    isError.value = true
    statusMsg.value = '请至少输入 4 个字的反馈内容'
    return
  }
  busy.value = true
  try {
    const res = await apiRequest('/api/feedback', {
      method: 'POST',
      body: JSON.stringify({
        category: category.value,
        content: content.value.trim(),
        pageUrl: typeof window !== 'undefined' ? window.location.pathname : ''
      })
    })
    if (!res.ok) {
      isError.value = true
      statusMsg.value = res.message
      return
    }
    content.value = ''
    statusMsg.value = '感谢反馈！已提交至后台队列，我们会尽快核实处理。'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <form class="xp-fb-box" @submit.prevent="submit">
    <div class="xp-fb-row">
      <label for="xp-fb-cat">反馈类型</label>
      <select id="xp-fb-cat" v-model="category">
        <option value="内容纠错">内容纠错</option>
        <option value="功能建议">功能建议</option>
        <option value="工具价格更新">工具价格/入口更新</option>
        <option value="其他">其他</option>
      </select>
    </div>
    <textarea
      v-model="content"
      rows="3"
      maxlength="1000"
      placeholder="请描述具体页面、需要纠错的内容或功能建议（请勿填写个人隐私或密码）"
    />
    <div class="xp-fb-foot">
      <span v-if="statusMsg" :class="['xp-fb-msg', { err: isError }]">{{ statusMsg }}</span>
      <button type="submit" :disabled="busy">{{ busy ? '提交中...' : '提交反馈' }}</button>
    </div>
  </form>
</template>

<style scoped>
.xp-fb-box { margin: 18px 0; padding: 18px; border-radius: 12px; border: 1px solid var(--xp-border); background: var(--xp-bg); display: grid; gap: 12px; }
.xp-fb-row { display: flex; align-items: center; gap: 10px; }
.xp-fb-row label { font-size: 13.5px; font-weight: 600; }
.xp-fb-row select, .xp-fb-box textarea { border-radius: 8px; border: 1px solid var(--xp-border); background: var(--xp-surface); color: var(--xp-text-1); padding: 8px 10px; font-size: 14px; }
.xp-fb-box textarea { width: 100%; resize: vertical; }
.xp-fb-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.xp-fb-foot button { margin-left: auto; padding: 8px 16px; border-radius: 8px; border: none; background: var(--xp-brand); color: var(--xp-brand-ink); font-weight: 600; cursor: pointer; }
.xp-fb-msg { font-size: 13px; color: var(--xp-brand); font-weight: 600; }
.xp-fb-msg.err { color: #b91c1c; }
</style>
