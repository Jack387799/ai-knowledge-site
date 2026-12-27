<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export type Exercise = 'prompt-builder' | 'evidence' | 'agent-loop' | 'git-revert'
const props = defineProps<{ mode: Exercise }>()
const blocks = ['角色', '任务', '约束', '示例']
const defaults = ['你是课程助教。', '把通知改成一条待办。', '只写原文提到的时间，缺项写待确认。', '例：周三交初稿 → 周三｜提交初稿。']
const enabled = ref([false, true, false, false])
const values = ref([...defaults])
const prompt = computed(() => values.value.filter((v, i) => enabled.value[i] && v.trim()).join('\n'))
const copy = ref('')
const manual = ref<HTMLTextAreaElement>()
watch(prompt, () => { copy.value = '' })
async function copyPrompt() {
  const text = prompt.value
  try {
    await navigator.clipboard.writeText(text)
    if (prompt.value === text) copy.value = '已复制 ✓'
  } catch {
    if (prompt.value !== text) return
    manual.value?.focus()
    manual.value?.select()
    copy.value = '请手动复制'
  }
}

const evidence = [
  ['转发消息', '群里有人说「周五交终稿」，没有原链接。'],
  ['课程公告', '周五 18:00 前交初稿。终稿安排另行通知。'],
  ['修订通知', '初稿截止改至周四 18:00，其他安排不变。']
]
const opened = ref([true, false, false])
const verdict = computed(() => !opened.value[1] ? '缺少原公告。转发消息不能证明终稿日期。'
  : opened.value[2] ? '初稿改到周四 18:00。两份原文都未给出终稿日期。'
    : '公告只说周五交初稿。还要查有没有修订。')

const step = ref(0)
const offline = ref(false)
const loop = computed(() => [
  'Think · 目标是找到初稿日期。先列出要读的资料，暂不改日历。',
  'Act · 尝试只读打开课程公告。没有请求写入权限。',
  offline.value ? 'Observe · 文件不可读，没有取得日期。' : 'Observe · 读到「初稿改至周四 18:00」。',
  offline.value ? '停止。请用户提供可读的公告，再从头核对。' : '返回草稿「周四 18:00 交初稿」。写入日历需要另行确认。'
])
const git = [
  'A · 番茄钟能正常暂停。工作区干净。',
  'B · 已提交改动，暂停按钮失效。A 仍在历史中。',
  'C · 新增一条撤销 B 的提交，保留历史。这一步没有更改远程分支。'
]
const snapshots = ['暂停可用', '暂停失效', '暂停恢复']
</script>

<template>
  <section class="practice" :data-exercise="mode">
    <template v-if="mode === 'prompt-builder'">
      <strong>勾选积木，改写自己的任务</strong>
      <svg viewBox="0 0 320 70" role="img" aria-label="选中的内容会汇入下方提示词">
        <g v-for="(b,i) in blocks" :key="b" :transform="'translate(' + (i * 80 + 40) + ' 18)'">
          <path v-if="enabled[i] && values[i].trim()" :d="'M0 12 V26 H' + (120 - i * 80) + 'V46'" />
          <rect x="-35" y="-16" width="70" height="32" rx="6" :class="{ lit: enabled[i] && values[i].trim() }"/>
          <text y="5">{{ b }}</text>
        </g>
        <circle cx="160" cy="64" r="5" class="lit"/>
      </svg>
      <div v-for="(block,i) in blocks" :key="block" class="brick">
        <label><input type="checkbox" v-model="enabled[i]"/> {{ block }}</label>
        <input type="text" v-model="values[i]" :aria-label="block + '内容'" @input="enabled[i] = true"/>
      </div>
      <textarea ref="manual" readonly rows="5" aria-label="组合预览" :value="prompt" placeholder="选中一个积木开始" />
      <button @click="copyPrompt" :disabled="!prompt">复制组合</button>
      <span role="status">{{ copy }}</span>
    </template>

    <template v-else-if="mode === 'evidence'">
      <strong>「周五交终稿」有依据吗？</strong>
      <svg viewBox="0 0 320 96" role="img" aria-label="消息、原公告和修订的证据关系">
        <path d="M50 46 L160 76 L270 46 M160 46 V76" stroke-dasharray="4 3"/>
        <g v-for="(item, i) in evidence" :key="item[0]" :transform="'translate('+(50+i*110)+' 26)'">
          <rect x="-46" y="-20" width="92" height="40" rx="8" :class="{lit:opened[i]}"/>
          <text y="5">{{ item[0] }}</text>
        </g>
        <rect x="105" y="61" width="110" height="32" rx="8" :class="{lit:opened[1] && opened[2]}"/>
        <text x="160" y="82">{{ opened[1] && opened[2] ? '终稿待定' : '核对原文' }}</text>
      </svg>
      <button v-for="(item,i) in evidence" :key="item[0]" :aria-pressed="opened[i]" @click="opened[i] = !opened[i]">{{ item[0] }}</button>
      <div v-for="(item,i) in evidence" :key="i"><p v-if="opened[i]">{{ item[1] }}</p></div>
      <p class="result" role="status">{{ verdict }}</p>
    </template>

    <template v-else-if="mode === 'agent-loop'">
      <strong>让助手查一次交稿日期</strong>
      <svg viewBox="0 0 320 126" role="img" aria-label="计划、调用、观察，再决定停止还是返回">
        <path d="M84 34 H116 L108 28 M116 34 L108 40 M202 34 H234 L226 28 M234 34 L226 40 M276 54 V100 H44 V54 L38 62 M44 54 L50 62"/>
        <g v-for="(label,i) in ['计划','调用','观察']" :key="label" :transform="'translate('+(44+i*116)+' 34)'">
          <rect x="-40" y="-20" width="80" height="40" rx="20" :class="{lit:step === i}"/>
          <text y="5">{{ label }}</text>
        </g>
        <rect x="106" y="80" width="108" height="40" rx="8" :class="{lit:step === 3}"/>
        <text x="160" y="105">{{ offline ? '停止并询问' : '返回草稿' }}</text>
      </svg>
      <label><input v-model="offline" type="checkbox" @change="step = 0"/> 模拟文件不可读</label>
      <p class="result" role="status">{{ loop[step] }}</p>
      <button @click="step = (step + 1) % 4">{{ step === 3 ? '重新演示' : '下一步 →' }}</button>
    </template>

    <template v-else>
      <strong>改坏暂停按钮，能保住历史吗？</strong>
      <svg viewBox="0 0 320 96" role="img" aria-label="三个版本依次追加，撤销后旧版本仍在">
        <path :d="'M48 32 H' + (48 + 112*step)"/>
        <g v-for="(label,i) in snapshots" :key="label" :transform="'translate('+(48+112*i)+' 32)'">
          <circle r="21" :class="{lit:step === i}"/>
          <text y="5">{{ 'ABC'[i] }}</text>
          <text y="49">{{ i <= step ? label : '未提交' }}</text>
        </g>
      </svg>
      <p class="result" role="status">{{ git[step] }}</p>
      <button @click="step = (step+1)%3">{{ ['提交改动','模拟 git revert B','重新演示'][step] }}</button>
    </template>
    <small>本页演示使用示例材料，不会调用模型、读取文件或执行命令。</small>
  </section>
</template>

<style scoped>
.practice { min-width:0; color:var(--xp-text-1); }
.practice svg { display:block; margin:14px auto; width:min(100%, 460px); }
.practice path { stroke:var(--xp-brand); stroke-width:1.6; fill:none; }
.practice rect, .practice circle { fill:var(--xp-surface); stroke:var(--xp-border); }
.practice .lit { fill:var(--xp-brand); stroke:var(--xp-brand); }
.practice text { text-anchor:middle; font-size:14px; fill:currentColor; }
.practice .lit + text { fill:var(--xp-brand-ink); }
.practice button, .practice input[type=text], .practice textarea {
  border:1px solid var(--xp-border); border-radius:8px; padding:7px 10px;
  font:inherit; font-size:14px; color:inherit; background:var(--xp-surface); min-height:42px;
}
.practice button { margin:4px 6px 4px 0; }
.practice button:not([aria-pressed]), .practice button[aria-pressed=true] { background:var(--xp-brand); color:var(--xp-brand-ink); }
.practice button:disabled { opacity:.6; cursor:not-allowed; }
.brick { display:grid; grid-template-columns:72px minmax(0,1fr); align-items:center; margin-bottom:6px; }
.practice label { display:flex; gap:6px; align-items:center; min-height:42px; font-size:14px; }
.practice input { accent-color:var(--xp-brand); min-width:0; }
.practice textarea { width:100%; resize:vertical; line-height:1.65; }
.practice small { display:block; font-size:13px; margin-top:12px; color:var(--xp-text-3); }
.practice p { font-size:15px; margin:10px 0; }
.practice .result { padding:12px; background:var(--xp-brand-soft); border-radius:8px; }
</style>
