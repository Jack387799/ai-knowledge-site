<script setup lang="ts">
import { computed, ref } from 'vue'

type SceneKey = 'learn' | 'work' | 'build'
type PromptMode = 'weak' | 'strong'

const scene = ref<SceneKey>('learn')
const mode = ref<PromptMode>('strong')
const copied = ref(false)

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

async function copyStrongPrompt() {
  try {
    await navigator.clipboard.writeText(current.value.strongPrompt)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1800)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <section class="xp-hero-wrap">
    <div class="xp-hero">
      <div class="xp-hero-grid-bg" aria-hidden="true"></div>
      <div class="xp-hero-inner">
        <div class="xp-hero-left">
          <div class="xp-hero-eyebrow">XP STUDIO AI · 中文学习与实践平台</div>
          <h1 class="xp-hero-title">
            从认识 AI，<br />
            <span class="xp-hero-accent">到做出第一个作品。</span>
          </h1>
          <p class="xp-hero-subtitle">
            从工具选择、提示词和 AI 编程，到学习提效与教师备课。通过真实案例和动手实践，一步步掌握 AI。
          </p>
          <div class="xp-hero-actions">
            <a href="/kb/roadmap" class="xp-btn-primary">开始免费学习</a>
            <a href="/tools/" class="xp-btn-secondary">探索 AI 工具</a>
            <a href="/prompts/square" class="xp-hero-text-link">浏览提示词广场 →</a>
          </div>
        </div>

        <div class="xp-hero-right">
          <div class="xp-demo-card">
            <div class="xp-demo-head">
              <div>
                <span class="xp-demo-label">站内可交互示例 · 学会向 AI 提问</span>
                <h2 class="xp-demo-title">好提示词 vs 普通提问</h2>
              </div>
              <div class="xp-mode-switch" role="group" aria-label="提问方式切换">
                <button
                  type="button"
                  class="xp-mode-btn"
                  :class="{ active: mode === 'strong' }"
                  @click="mode = 'strong'"
                >
                  结构化提问
                </button>
                <button
                  type="button"
                  class="xp-mode-btn"
                  :class="{ active: mode === 'weak' }"
                  @click="mode = 'weak'"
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
                @click="scene = key as SceneKey"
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
                <span class="xp-block-tag neutral">预期效果差异</span>
                <p>{{ activeResultText }}</p>
              </div>
              <ul v-if="mode === 'strong'" class="xp-tip-list">
                <li v-for="tip in current.tips" :key="tip">✓ {{ tip }}</li>
              </ul>
            </div>

            <div class="xp-demo-foot">
              <button type="button" class="xp-copy-mini" @click="copyStrongPrompt">
                {{ copied ? '已复制示例 ✓' : '复制结构化指令' }}
              </button>
              <a href="/prompts/">查看提问心法教程 →</a>
            </div>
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

.xp-hero-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(28, 25, 23, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(28, 25, 23, 0.035) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse 85% 75% at 62% 38%, #000 30%, transparent 100%);
  pointer-events: none;
}

.dark .xp-hero-grid-bg {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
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

.xp-hero-text-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--xp-text-2);
  text-decoration: none;
}

.xp-hero-text-link:hover {
  color: var(--xp-brand);
}

.xp-hero-right {
  display: flex;
  justify-content: flex-end;
}

.xp-demo-card {
  width: 100%;
  max-width: 440px;
  background: var(--xp-surface);
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-panel);
  box-shadow: var(--xp-shadow-md);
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

.xp-demo-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--xp-text-3);
}

.xp-demo-title {
  margin: 3px 0 0;
  font-size: 16.5px;
  font-weight: 700;
  color: var(--xp-text-1);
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
</style>
