<script setup lang="ts">
import { computed, ref, watch } from 'vue'

type SceneKey = 'learn' | 'work' | 'build'
type PromptMode = 'weak' | 'strong'

const scene = ref<SceneKey>('learn')
const mode = ref<PromptMode>('strong')
const copied = ref(false)
const copyError = ref(false)
const demo = ref<'graph' | 'ask'>('graph')
const offset = ref(-3)
const roots = computed(() => {
  const distance = Math.sqrt(1 - offset.value)
  return offset.value > 1 ? [] : offset.value === 1 ? [1] : [1 - distance, 1 + distance]
})
const caption = computed(() => ['没有交点', '刚好相切', '有两个交点'][roots.value.length])
watch([scene, mode, demo], () => { copied.value = copyError.value = false })

const scenes: Record<
  SceneKey,
  {
    label: string
    weakPrompt: string
    weakResult: string
    strongPrompt: string
    strongResult: string
    tips: string[]
  }
> = {
  learn: {
    label: '学概念',
    weakPrompt: '什么是大语言模型？',
    weakResult: '返回一段堆满专业术语的百科长文，新手看完还是不知道它能帮自己做什么。',
    strongPrompt: '请用生活类比向零基础的人解释“大语言模型”，控制在 120 字内，并举 2 个日常能用的例子。',
    strongResult: '先给出“像读过海量书的文字接龙助手”的直觉，再列出写周报、总结长文章 2 个立刻能试的例子。',
    tips: ['明确受众（零基础）', '限制字数与表达方式', '要求具体日常示例']
  },
  work: {
    label: '办公提效',
    weakPrompt: '帮我写一份本周工作总结。',
    weakResult: '内容空泛套话多，缺少真实工作重点，需要自己从头重写。',
    strongPrompt: '请把以下 3 条零散工作记录整理成“本周进展 + 下周计划”周报，语气客观精炼，不超过 200 字。',
    strongResult: '结构清晰、重点突出，保留你的真实业务细节，直接复制微调就能发送。',
    tips: ['提供真实素材输入', '指定输出结构', '控制语气与字数']
  },
  build: {
    label: '做网页',
    weakPrompt: '帮我做一个学习网站。',
    weakResult: '直接输出一堆看不懂的框架代码，新手不知道怎么在本地打开。',
    strongPrompt: '请用单个 HTML 文件做一个“待办清单”网页，支持添加、勾选完成和本地保存，双击即可在浏览器运行。',
    strongResult: '生成可直接双击打开的完整单文件网页，并附带清楚的运行与修改说明。',
    tips: ['限定技术形态（单文件）', '列出核心功能点', '明确运行方式']
  }
}

const current = computed(() => scenes[scene.value])
const activePromptText = computed(() =>
  mode.value === 'strong' ? current.value.strongPrompt : current.value.weakPrompt
)
const activeResultText = computed(() =>
  mode.value === 'strong' ? current.value.strongResult : current.value.weakResult
)

const quickEntries = [
  { title: '找 AI 工具', desc: '按场景与额度筛选', link: '/tools/', icon: 'compass' },
  { title: '找提示词', desc: '参数化模板即复制', link: '/prompts/square', icon: 'sparkles' },
  { title: '学 AI 编程', desc: '零基础到建站上线', link: '/kb/coding-intro', icon: 'code' },
  { title: 'AI 辅助学习', desc: '高数、教材与论文', link: '/edu/student-math-english', icon: 'book' },
  { title: '教师备课', desc: '教学设计与分层题', link: '/edu/teacher-design', icon: 'board' },
  { title: '数学实验室', desc: '函数导数动态演示', link: '/edu/math-lab', icon: 'chart' }
]

async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(activePromptText.value)
    copyError.value = false
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copyError.value = true
    copied.value = false
  }
}
</script>

<template>
  <section class="xp-hero-wrap">
    <div class="xp-hero">
      <div class="xp-hero-inner">
        <div class="xp-hero-left">
          <div class="xp-hero-eyebrow">AI 科普 · 编程实践 · 教育实验室</div>
          <h1 class="xp-hero-title">看懂 AI，<br /><span class="xp-hero-accent">做出第一个作品。</span></h1>
          <p class="xp-hero-subtitle">用一句话搭一个番茄钟，拖一条曲线讲清一道题。<br />所有教程都能直接读，登录后可同步进度。</p>
          <div class="xp-hero-actions">
            <a href="/kb/02-quick-start" class="xp-btn-primary">动手做番茄钟 →</a>
            <a href="/kb/01-basics" class="xp-btn-secondary">先认识 AI</a>
          </div>
        </div>

        <div class="xp-hero-right">
          <div class="xp-demo-card">
            <div class="sample-tabs" role="group" aria-label="切换动手示例">
              <button :aria-pressed="demo === 'graph'" @click="demo = 'graph'">数学实验</button>
              <button :aria-pressed="demo === 'ask'" @click="demo = 'ask'">练习提问</button>
            </div>
            <template v-if="demo === 'graph'">
              <h2 class="sample-title">拖动滑块，让它刚好碰到横轴</h2>
              <svg viewBox="0 0 390 200" role="img" :aria-label="'抛物线与横轴' + caption">
                <path v-for="i in 13" :key="i" :d="'M'+ (i*30-15) +' 0v200'" stroke="var(--xp-border)" opacity=".48"/>
                <path v-for="i in 11" :key="i" :d="'M0 '+(i*18-8)+'h390'" stroke="var(--xp-border)" opacity=".48"/>
                <path d="M0 100H390M165 0V200" stroke="var(--xp-text-3)" />
                <g fill="var(--xp-text-2)" font-size="14">
                  <text x="374" y="92">x</text><text x="148" y="15">y</text>
                  <text x="149" y="118">0</text>

                </g>
                <g :transform="'translate(195 ' + (100 - 18 * (offset - 1)) + ')'">
                  <path d="M-120 -288 Q0 288 120 -288" stroke="var(--xp-brand)" stroke-width="3.5" fill="none" />
                  <circle r="5" fill="var(--xp-brand)" />
                </g>
                <circle v-for="x in roots" :key="x" :cx="165 + 30*x" cy="100" r="6" stroke="var(--xp-surface)" stroke-width="2" fill="var(--xp-amber)"/>
              </svg>
              <div class="equation">y = x² − 2x {{ offset === 0 ? '' : offset > 0 ? '+ ' + offset : '− ' + Math.abs(offset) }}</div>
              <label class="dial">c = {{ offset }}<input v-model.number="offset" aria-label="平移抛物线，改变常数 c" type="range" min="-4" max="4" step=".5" /></label>
              <div class="xp-demo-foot">
                <span role="status">{{ caption }} · 顶点高度 {{ offset - 1 }}</span>
                <a href="/edu/math-lab">进入数学实验室 →</a>
              </div>
            </template>
            <template v-else>
            <div class="xp-demo-head">
              <div class="xp-mode-switch" role="group" aria-label="提问方式切换">
                <button
                  type="button"
                  class="xp-mode-btn"
                  :class="{ active: mode === 'strong' }"
                  :aria-pressed="mode === 'strong'" @click="mode = 'strong'"
                >
                  结构化提问
                </button>
                <button
                  type="button"
                  class="xp-mode-btn"
                  :class="{ active: mode === 'weak' }"
                  :aria-pressed="mode === 'weak'" @click="mode = 'weak'"
                >
                  普通提问
                </button>
              </div>
            </div>

            <div class="xp-scene-tabs" role="group" aria-label="应用场景切换">
              <button
                v-for="(item, key) in scenes"
                :key="key"
                type="button"
                class="xp-scene-pill"
                :class="{ active: scene === key }"
                :aria-pressed="scene === key" @click="scene = key as SceneKey"
              >
                {{ item.label }}
              </button>
            </div>

            <div class="xp-prompt-preview">
              <div class="xp-preview-block">
                <span class="xp-block-tag" :class="mode === 'strong' ? 'good' : 'weak'">
                  {{ mode === 'strong' ? '发给 AI 的结构化指令' : '常见模糊问法' }}
                </span>
                <p>{{ activePromptText }}</p>
              </div>
              <div class="xp-preview-block result">
                <span class="xp-block-tag neutral">示例解读 · 非实时生成</span>
                <p>{{ activeResultText }}</p>
              </div>
              <ul v-if="mode === 'strong'" class="xp-tip-list">
                <li v-for="tip in current.tips" :key="tip">✓ {{ tip }}</li>
              </ul>
            </div>

            <div class="xp-demo-foot">
              <button type="button" class="xp-copy-mini" @click="copyPrompt">
                {{ copied ? '已复制示例 ✓' : '复制当前问法' }}
              </button>
              <a href="/prompts/">学习提问技巧 →</a>
            </div>
            <p v-if="copyError" role="status">浏览器未允许复制，请选中上方问法手动复制。</p>
            </template>
          </div>
        </div>
      </div>
    </div>

    <!-- 6 个轻量化功能入口横轨（紧接首屏下方） -->
    <div class="xp-quick-band">
      <div class="xp-quick-inner">
        <div class="xp-quick-rail">
          <a v-for="entry in quickEntries" :key="entry.title" :href="entry.link" class="xp-quick-cell">
            <span class="xp-quick-icon" aria-hidden="true">
              <svg v-if="entry.icon === 'compass'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>
              <svg v-else-if="entry.icon === 'sparkles'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>
              <svg v-else-if="entry.icon === 'code'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
              <svg v-else-if="entry.icon === 'book'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              <svg v-else-if="entry.icon === 'board'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16v4"/></svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-5 4 3 5-7"/></svg>
            </span>
            <div class="xp-quick-text">
              <span class="xp-quick-title">{{ entry.title }}</span>
              <span class="xp-quick-desc">{{ entry.desc }}</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xp-hero-wrap {
  background: var(--xp-surface);
}

.xp-hero {
  position: relative;
  border-bottom: 1px solid var(--xp-border);
  background: var(--xp-bg);
  overflow: hidden;
}

.xp-hero-inner {
  position: relative;
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 52px 24px 56px;
  display: grid;
  grid-template-columns: 1.06fr 0.94fr;
  gap: 44px;
  align-items: center;
}

.xp-hero-eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--xp-brand);
  margin-bottom: 14px;
}

.xp-hero-title {
  font-family: var(--xp-font-serif);
  margin: 0 0 18px;
  font-size: clamp(32px, 4.1vw, 50px);
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.025em;
  color: var(--xp-text-1);
}

.xp-hero-accent {
  color: var(--xp-brand);
}

.xp-hero-subtitle {
  margin: 0 0 28px;
  font-size: clamp(15.5px, 1.45vw, 18px);
  line-height: 1.72;
  color: var(--xp-text-2);
  max-width: 500px;
  text-wrap: pretty;
}

.xp-hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 14px;
}

.xp-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 22px;
  border-radius: var(--xp-radius-btn);
  background: var(--xp-brand);
  color: var(--xp-brand-ink);
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  transition: background var(--xp-transition), transform var(--xp-transition);
}

.xp-btn-primary:hover {
  background: var(--xp-brand-dark);
  transform: translateY(-1px);
}

.xp-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 20px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: border-color var(--xp-transition), transform var(--xp-transition);
}

.xp-btn-secondary:hover {
  border-color: var(--xp-brand);
  transform: translateY(-1px);
}

.xp-hero-right {
  display: flex;
  justify-content: flex-end;
}

.xp-demo-card {
  width: 100%;
  max-width: 470px;
  background: var(--xp-surface);
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-panel);
  box-shadow: var(--xp-shadow-sm);
  padding: 20px 22px;
}

.xp-demo-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--xp-border);
}

.xp-mode-switch {
  display: inline-flex;
  background: var(--xp-surface-2);
  padding: 3px;
  border-radius: 9px;
  border: 1px solid var(--xp-border);
  gap: 2px;
  flex-shrink: 0;
}

.xp-mode-btn {
  border: none;
  background: transparent;
  color: var(--xp-text-2);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 9px;
  border-radius: 6px;
  cursor: pointer;
}

.xp-mode-btn.active {
  background: var(--xp-surface);
  color: var(--xp-brand);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.xp-scene-tabs {
  display: flex;
  gap: 6px;
  margin-top: 12px;
}

.xp-scene-pill {
  flex: 1;
  min-height: 34px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-2);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.xp-scene-pill.active {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: var(--xp-brand-ink);
}

.xp-prompt-preview {
  margin: 12px 0 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.xp-preview-block {
  padding: 11px 13px;
  border-radius: 10px;
  background: var(--xp-bg);
  border: 1px solid var(--xp-border);
}

.xp-preview-block p {
  margin: 5px 0 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--xp-text-1);
}

.xp-preview-block.result p {
  color: var(--xp-text-2);
}

.xp-block-tag {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 5px;
}

.xp-block-tag.good {
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
}

.xp-block-tag.weak {
  background: var(--xp-amber-soft);
  color: var(--xp-amber);
}

.xp-block-tag.neutral {
  background: var(--xp-surface-2);
  color: var(--xp-text-3);
}

.xp-tip-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  font-size: 12px;
  font-weight: 600;
  color: var(--xp-brand);
}

.xp-demo-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--xp-border);
}

.xp-copy-mini {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-1);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.xp-copy-mini:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-demo-foot a {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--xp-teal);
  text-decoration: none;
}

.xp-demo-foot a:hover {
  text-decoration: underline;
}

/* 6-Column Quick Entry Rail */
.xp-quick-band {
  background: var(--xp-surface);
  border-bottom: 1px solid var(--xp-border);
}

.xp-quick-inner {
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 0 24px;
}

.xp-quick-rail {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
}

.xp-quick-cell {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 18px 12px;
  text-decoration: none;
  border-right: 1px solid var(--xp-border);
  transition: background var(--xp-transition);
}

.xp-quick-cell:last-child {
  border-right: none;
}

.xp-quick-cell:hover {
  background: var(--xp-bg);
}

.xp-quick-icon {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.xp-quick-icon svg {
  width: 17px;
  height: 17px;
}

.xp-quick-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.xp-quick-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--xp-text-1);
  white-space: nowrap;
}

.xp-quick-desc {
  font-size: 12px;
  color: var(--xp-text-3);
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 1024px) {
  .xp-quick-rail {
    grid-template-columns: repeat(3, 1fr);
  }

  .xp-quick-cell {
    border-bottom: 1px solid var(--xp-border);
  }

  .xp-quick-cell:nth-child(3n) {
    border-right: none;
  }
}

@media (max-width: 960px) {
  .xp-hero-inner {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 34px 20px 38px;
  }

  .xp-hero-right {
    justify-content: flex-start;
  }

  .xp-demo-card {
    max-width: 100%;
  }
}

@media (max-width: 640px) {
  .xp-quick-inner {
    padding: 0 18px;
  }

  .xp-quick-rail {
    grid-template-columns: repeat(2, 1fr);
  }

  .xp-quick-cell {
    padding: 14px 10px;
  }

  .xp-quick-cell:nth-child(3n) {
    border-right: 1px solid var(--xp-border);
  }

  .xp-quick-cell:nth-child(2n) {
    border-right: none;
  }
}

@media (max-width: 480px) {
  .xp-hero-inner {
    padding: 26px 18px 32px;
    gap: 22px;
  }

  .xp-hero-title {
    font-size: 30px;
    margin-bottom: 12px;
  }

  .xp-hero-subtitle {
    margin-bottom: 20px;
    font-size: 15px;
  }

  .xp-demo-card {
    padding: 16px;
  }
}
.sample-tabs { display:flex; gap:22px; border-bottom:1px solid var(--xp-border); }
.sample-tabs button { font-size:14px; font-weight:600; color:var(--xp-text-3); border-bottom:2px solid transparent; }
.sample-tabs button[aria-pressed=true] { color:var(--xp-brand); border-color:currentColor; }
.xp-demo-card :is(button, a, input) { min-height:42px; }
.sample-title { margin:18px 0 10px; font:700 clamp(17px,2vw,21px)/1.4 var(--xp-font-serif); }
.xp-demo-card svg { display:block; width:100%; overflow:hidden; }
.equation { text-align:center; font: 17px/1.5 Georgia,serif; color: var(--xp-text-1); }
.xp-demo-foot a { display:inline-flex; align-items:center; }
.dial { display:grid; grid-template-columns:74px 1fr; align-items:center; margin-top:8px; font:600 16px/1.4 Georgia,serif; }
.dial input { width:100%; accent-color:var(--xp-brand); cursor:ew-resize; }
.xp-demo-foot { padding-top:6px; margin-top:4px; font-size:13px; color:var(--xp-text-2); flex-wrap:wrap; }
.xp-demo-head { padding:10px 0 0; border:0; }
.xp-preview-block { background:transparent; border:0; padding:6px 0; }
@media(max-width:640px) {
  .xp-hero-inner { padding:24px 18px; gap:22px; }
  .xp-hero-title { font-size:34px; margin-bottom:12px; }
  .xp-hero-subtitle { margin-bottom:18px; font-size:15px; }
  .xp-demo-card { padding:10px 16px 8px; }
  .xp-hero-actions a { padding:0 16px; }
}
</style>
