<script setup lang="ts">
import { computed, ref } from 'vue'

type LoopStep = 'ai' | 'verify' | 'teach' | 'build'

const OX = 180
const OY = 125
const SCALE = 20

const cVal = ref(-3)
const predictedGuess = ref<number | null>(null)
const solutionRevealed = ref(false)
const hasObservedTangent = ref(false)
const activeTab = ref<LoopStep>('ai')

const copyStatus = ref('')
const manualCopyText = ref('')
const showManualCopy = ref(false)

const variantRaw = ref('')
const variantFeedback = ref('独立作答区，不受主实验滑块范围限制，按 Enter 可直接提交。')
const hintLevel = ref(0)

const tabList: { id: LoopStep; label: string }[] = [
  { id: 'ai', label: '预写讲解' },
  { id: 'verify', label: '手工验证' },
  { id: 'teach', label: '课堂变式' },
  { id: 'build', label: '制作教程' }
]
const tabRefs = ref<(HTMLButtonElement | null)[]>([])

function toX(x: number) {
  return OX + x * SCALE
}
function toY(y: number) {
  return OY - y * SCALE
}

const eqText = computed(() => {
  const c = cVal.value
  const sign = c >= 0 ? `+ ${c.toFixed(1)}` : `− ${Math.abs(c).toFixed(1)}`
  return `y = x² − 2x ${sign}`
})

const curvePath = computed(() => {
  let d = ''
  for (let x = -4.2; x <= 6.2; x += 0.1) {
    const y = x * x - 2 * x + cVal.value
    d += (d === '' ? 'M' : 'L') + `${toX(x).toFixed(1)},${toY(y).toFixed(1)}`
  }
  return d
})

const vertexY = computed(() => cVal.value - 1)
const svgVx = computed(() => toX(1))
const svgVy = computed(() => toY(vertexY.value))
const vertexLabelY = computed(() => (vertexY.value <= -4 ? svgVy.value - 10 : svgVy.value + 16))
const discriminant = computed(() => 4 - 4 * cVal.value)
const isTangent = computed(() => Math.abs(discriminant.value) < 1e-6)

const roots = computed(() => {
  const d = discriminant.value
  if (Math.abs(d) < 1e-6) return [1]
  if (d > 0) return [1 - Math.sqrt(d) / 2, 1 + Math.sqrt(d) / 2]
  return []
})

const statusInfo = computed(() => {
  if (isTangent.value) {
    return { cls: 'tangent', text: '✓ 刚好相切（顶点与零点在 (1,0) 重合）' }
  }
  if (discriminant.value > 0) {
    return { cls: '', text: '● 两不等实根（相交 2 点）' }
  }
  return { cls: 'noroot', text: '△ 无实数根（悬空无交点）' }
})

const rootsDisplay = computed(() => {
  if (isTangent.value) return '1.00（与顶点重合）'
  if (roots.value.length === 2) return `${roots.value[0].toFixed(2)} , ${roots.value[1].toFixed(2)}`
  return '无实数根'
})

const vertexSvgLabel = computed(() =>
  isTangent.value ? '顶点 / 唯一零点 (1, 0)' : `顶点 (1, ${vertexY.value.toFixed(1)})`
)

const canShowVerifySolution = computed(
  () => predictedGuess.value !== null || solutionRevealed.value || hasObservedTangent.value
)

const aiExplanation = computed(() => {
  const c = cVal.value
  return `【预写讲解示例（离线演示，未调用外部 AI 服务）】当前 c = ${c.toFixed(1)}：y = (x − 1)² + (${(c - 1).toFixed(1)})。改变 c 只会上下平移整条抛物线，不改变开口大小与对称轴 x = 1。`
})

const feedbackHtml = computed(() => {
  const g = predictedGuess.value
  const c = cVal.value
  if (g === null) {
    return '<strong>尚未记录预测：</strong>选一个猜想，或用左侧滑块观察顶点与零点变化。'
  }
  const predSummary =
    g === 1
      ? '你刚才预测 <strong>c = 1</strong>（正确：c = 1 时顶点刚好落到 (1, 0)）。'
      : `你刚才预测 <strong>c = ${g}</strong>（${g === 0 ? 'c = 0 时顶点在 (1, -1)' : 'c = 2 时顶点在 (1, 1)'}）。`

  if (Math.abs(c - g) < 1e-6) {
    return c === 1
      ? `${predSummary} 当前 c = 1.0，判别式 Δ = 0，顶点与唯一零点在 (1, 0) 重合。`
      : `${predSummary} 试着把滑块调到其他数值，看看顶点何时刚好碰到 x 轴。`
  }

  const currentState =
    Math.abs(c - 1) < 1e-6
      ? '当前已调参至 c = 1.0，图形刚好与 x 轴相切于 (1, 0)（唯一重根）。'
      : c < 1
        ? `当前已调参至 c = ${c.toFixed(1)}，当前图形与 x 轴有两个交点。`
        : `当前已调参至 c = ${c.toFixed(1)}，当前图形悬空在 x 轴上方，无实数根。`
  return `${predSummary}<br /><strong>当前状态：</strong>${currentState}`
})

function clearStaleCopy() {
  showManualCopy.value = false
  manualCopyText.value = ''
  copyStatus.value = ''
}

function onCChange(next: number) {
  cVal.value = next
  if (Math.abs(next - 1) < 1e-6) {
    hasObservedTangent.value = true
  }
  clearStaleCopy()
}

function stepC(delta: number) {
  const next = Math.min(3, Math.max(-4, +(cVal.value + delta).toFixed(1)))
  onCChange(next)
}

function selectGuess(g: number) {
  predictedGuess.value = g
  onCChange(g)
}

function resetAll() {
  predictedGuess.value = null
  solutionRevealed.value = false
  hasObservedTangent.value = false
  cVal.value = -3
  activeTab.value = 'ai'
  clearStaleCopy()
  variantRaw.value = ''
  hintLevel.value = 0
  variantFeedback.value = '独立作答区，不受主实验滑块范围限制，按 Enter 可直接提交。'
}

function onTabKeydown(e: KeyboardEvent, idx: number) {
  if (e.key === 'ArrowRight') {
    e.preventDefault()
    const nextIdx = (idx + 1) % tabList.length
    activeTab.value = tabList[nextIdx].id
    tabRefs.value[nextIdx]?.focus()
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    const prevIdx = (idx - 1 + tabList.length) % tabList.length
    activeTab.value = tabList[prevIdx].id
    tabRefs.value[prevIdx]?.focus()
  }
}

async function copyPrompt() {
  const c = cVal.value.toFixed(1)
  const promptText = `我正在探究二次函数 y = x² - 2x + c（当前 c = ${c}）。请先用几何平移直觉解释为什么只改 c 不改变对称轴，再通过配方与判别式 Δ = 4 - 4c 两种方法求解相切条件，并出 1 道同类型变式题让我练习。`
  try {
    await navigator.clipboard.writeText(promptText)
    showManualCopy.value = false
    copyStatus.value = '已复制提问指令 ✓'
  } catch {
    manualCopyText.value = promptText
    showManualCopy.value = true
    copyStatus.value = '浏览器限制自动复制，请在下方文本框全选并按 Ctrl/Cmd+C 复制'
  }
}

function checkVariant() {
  const raw = String(variantRaw.value ?? '').trim()
  const val = parseFloat(raw)
  if (!raw || Number.isNaN(val)) {
    variantFeedback.value = '请先输入一个数值再验证。'
    return
  }
  const diff = +(val - 4).toFixed(2)
  if (Math.abs(diff) < 1e-6) {
    variantFeedback.value = '回答正确！配方得 y = (x − 2)² + (c − 4)，当 c = 4 时顶点落在 (2, 0)，Δ = 16 − 4×4 = 0。'
  } else if (diff < 0) {
    variantFeedback.value = `当 c = ${val} 时，顶点纵坐标 c − 4 = ${diff} < 0，抛物线会与 x 轴相交于两点，还需往上平移。`
  } else {
    variantFeedback.value = `当 c = ${val} 时，顶点纵坐标 c − 4 = +${diff} > 0，抛物线悬空在 x 轴上方，无实数根。`
  }
}

function showVariantHint() {
  hintLevel.value = (hintLevel.value % 2) + 1
  variantFeedback.value =
    hintLevel.value === 1
      ? '提示 1：先把 x² − 4x 配成完全平方 (x − 2)² − 4。'
      : '提示 2：也可以用判别式 Δ = (-4)² − 4×1×c = 16 − 4c = 0 求解。'
}
</script>

<template>
  <section class="xp-hero">
    <div class="xp-hero-inner">
      <div class="xp-intro-bar">
        <div>
          <div class="xp-hero-eyebrow">XP STUDIO AI · AI 科普 × 动手实践 × 教育应用</div>
          <h1 class="xp-hero-title">先看懂，再动手：用实验理解 AI 与数学</h1>
          <p class="xp-hero-subtitle">
            提供零基础科普、工具查询与教育实验；可直接进入右方入口，也可先试试下面的抛物线实验。
          </p>
        </div>
        <div class="xp-quick-skip" aria-label="无需做题直达常用入口">
          <a href="/kb/" class="xp-skip-link">AI 知识库</a>
          <a href="/tools/" class="xp-skip-link">AI 工具导航</a>
          <a href="/prompts/square" class="xp-skip-link">提示词广场</a>
        </div>
      </div>

      <div class="xp-stage">
        <!-- Left: Graph + Adjacent Slider -->
        <div class="xp-graph-pane">
          <div class="xp-graph-head">
            <span class="xp-eq-readout">{{ eqText }}</span>
            <span class="xp-status-chip" :class="statusInfo.cls">{{ statusInfo.text }}</span>
          </div>

          <svg viewBox="0 0 440 270" class="xp-graph-svg" role="img" aria-label="二次函数 y = x² - 2x + c 动态坐标系">
            <defs>
              <pattern id="xp-v3-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--xp-border)" stroke-width="0.7" opacity="0.7" />
              </pattern>
            </defs>
            <rect width="440" height="270" fill="url(#xp-v3-grid)" />
            <line x1="0" y1="125" x2="440" y2="125" stroke="var(--xp-text-3)" stroke-width="1.3" opacity="0.65" />
            <line x1="180" y1="0" x2="180" y2="270" stroke="var(--xp-text-3)" stroke-width="1.3" opacity="0.65" />
            <g font-size="10.5" fill="var(--xp-text-3)" text-anchor="middle">
              <text x="100" y="139">-4</text>
              <text x="140" y="139">-2</text>
              <text x="171" y="138">0</text>
              <text x="220" y="139">2</text>
              <text x="260" y="139">4</text>
            </g>
            <g font-size="10.5" fill="var(--xp-text-3)" text-anchor="end">
              <text x="174" y="49">4</text>
              <text x="174" y="89">2</text>
              <text x="174" y="169">-2</text>
              <text x="174" y="209">-4</text>
            </g>
            <text x="426" y="118" font-size="11" fill="var(--xp-text-3)">x</text>
            <text x="187" y="14" font-size="11" fill="var(--xp-text-3)">y</text>

            <path :d="curvePath" fill="none" stroke="var(--xp-teal)" stroke-width="2.6" stroke-linecap="round" />
            <circle v-for="(rx, idx) in roots" :key="idx" :cx="toX(rx)" :cy="toY(0)" r="4.8" fill="var(--xp-brand)" />
            <circle :cx="svgVx" :cy="svgVy" r="5.5" fill="#dc2626" />
            <circle v-if="isTangent" :cx="svgVx" :cy="svgVy" r="10" fill="none" stroke="var(--xp-brand)" stroke-width="2" />
            <text :x="svgVx + 12" :y="vertexLabelY" font-size="11.5" fill="#dc2626" font-weight="700">
              {{ vertexSvgLabel }}
            </text>
          </svg>

          <div class="xp-slider-bar">
            <div class="xp-slider-top">
              <label for="xp-c-slider">
                调节常数项 c：<span style="color: var(--xp-brand); font-variant-numeric: tabular-nums;">c = {{ cVal.toFixed(1) }}</span>
              </label>
              <button type="button" class="xp-reset-btn" @click="resetAll">重新探索</button>
            </div>
            <div class="xp-slider-row">
              <button type="button" class="xp-step-btn" aria-label="减小 c 0.5" @click="stepC(-0.5)">−0.5</button>
              <input
                id="xp-c-slider"
                type="range"
                min="-4"
                max="3"
                step="0.5"
                :value="cVal"
                aria-label="调节常数项 c"
                @input="onCChange(parseFloat(($event.target as HTMLInputElement).value))"
              />
              <button type="button" class="xp-step-btn" aria-label="增大 c 0.5" @click="stepC(0.5)">+0.5</button>
            </div>
          </div>

          <div class="xp-num-bar">
            <div class="xp-num-cell">顶点（红点）<strong>(1.00, {{ vertexY.toFixed(2) }})</strong></div>
            <div class="xp-num-cell">判别式 Δ = 4 − 4c<strong>{{ discriminant.toFixed(2) }}</strong></div>
            <div class="xp-num-cell">实数根（绿点）<strong>{{ rootsDisplay }}</strong></div>
          </div>
        </div>

        <!-- Right: Predict + Verification Tabs -->
        <div class="xp-ctrl-pane">
          <div>
            <div class="xp-step-label">第 1 步 · 先猜后看</div>
            <p class="xp-predict-title">只改变 c，y = x² − 2x + c 何时刚好碰到横轴？</p>
            <div class="xp-predict-opts" role="group" aria-label="预测选项">
              <button
                v-for="g in [0, 1, 2]"
                :key="g"
                type="button"
                class="xp-btn-choice"
                :aria-pressed="predictedGuess === g"
                @click="selectGuess(g)"
              >
                猜 c = {{ g }}
              </button>
            </div>
            <div class="xp-feedback-note" aria-live="polite" v-html="feedbackHtml"></div>
          </div>

          <div class="xp-loop-wrap">
            <div class="xp-step-label">第 2 步 · 解释验证、课堂变式与教程</div>
            <div class="xp-loop-tabs" role="tablist" aria-label="学习闭环步骤">
              <button
                v-for="(tab, idx) in tabList"
                :key="tab.id"
                :ref="(el) => (tabRefs[idx] = el as HTMLButtonElement | null)"
                type="button"
                class="xp-loop-tab"
                role="tab"
                :id="`xp-tab-${tab.id}`"
                :aria-selected="activeTab === tab.id"
                :aria-controls="`xp-panel-${tab.id}`"
                :tabindex="activeTab === tab.id ? 0 : -1"
                @click="activeTab = tab.id"
                @keydown="onTabKeydown($event, idx)"
              >
                {{ tab.label }}
              </button>
            </div>

            <div v-show="activeTab === 'ai'" id="xp-panel-ai" class="xp-loop-panel" role="tabpanel" aria-labelledby="xp-tab-ai">
              <p>{{ aiExplanation }}</p>
              <div class="xp-inline-actions">
                <button type="button" class="xp-btn-solid" @click="copyPrompt">复制提问指令发给外部 AI</button>
                <span class="xp-copy-status" aria-live="polite">{{ copyStatus }}</span>
              </div>
              <textarea
                v-if="showManualCopy"
                v-model="manualCopyText"
                class="xp-manual-copy"
                rows="3"
                readonly
                aria-label="手动复制提问指令文本框"
              />
            </div>

            <div v-show="activeTab === 'verify'" id="xp-panel-verify" class="xp-loop-panel" role="tabpanel" aria-labelledby="xp-tab-verify">
              <p v-if="canShowVerifySolution">
                手工配方验证：x² − 2x + c = (x − 1)² + (c − 1)。要使抛物线刚好碰到横轴，等价于最低点纵坐标 c − 1 = 0（或判别式 Δ = 4 − 4c = 0），解得 c = 1。
              </p>
              <template v-else>
                <p>
                  配方提示：x² − 2x + c = (x − 1)² + (c − 1)。思考：当最低点纵坐标等于 0 时，抛物线刚好碰到横轴。请先完成预测或调参观察，也可主动点击下方按钮查看完整解法。
                </p>
                <div class="xp-inline-actions">
                  <button type="button" class="xp-btn-solid" @click="solutionRevealed = true">查看解法</button>
                </div>
              </template>
            </div>

            <div v-show="activeTab === 'teach'" id="xp-panel-teach" class="xp-loop-panel" role="tabpanel" aria-labelledby="xp-tab-teach">
              <p><strong>课堂变式作答：</strong>若改为 <strong>y = x² − 4x + c</strong>，只上下平移使其刚好与 x 轴相切，常数项 c 应等于多少？</p>
              <div class="xp-variant-row">
                <label for="xp-variant-input" style="font-size: 13px; font-weight: 600;">输入答案 c =</label>
                <input
                  id="xp-variant-input"
                  v-model="variantRaw"
                  class="xp-variant-input"
                  type="number"
                  step="any"
                  placeholder="例如 2"
                  @keydown.enter.prevent="checkVariant"
                />
                <button type="button" class="xp-btn-solid" @click="checkVariant">验证答案</button>
                <button type="button" class="xp-reset-btn" @click="showVariantHint">提示</button>
              </div>
              <p style="margin-top: 8px; font-size: 13px;" aria-live="polite">{{ variantFeedback }}</p>
            </div>

            <div v-show="activeTab === 'build'" id="xp-panel-build" class="xp-loop-panel" role="tabpanel" aria-labelledby="xp-tab-build">
              <p>本演示基于原生 SVG 与基础几何公式实现，不依赖第三方图表库。可前往站内教程了解如何用自然语言设计同款教学网页。</p>
              <div class="xp-inline-actions">
                <a href="/kb/project-edu-tools" class="xp-btn-solid">查看交互式教学工具教程 →</a>
                <a href="/edu/math-lab" class="xp-skip-link">打开完整数学实验室</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xp-hero {
  background: var(--xp-bg);
  border-bottom: 1px solid var(--xp-border);
  padding: 24px 0 34px;
}

.xp-hero-inner {
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 0 24px;
}

.xp-intro-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 18px;
}

.xp-hero-eyebrow {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--xp-brand);
  margin-bottom: 4px;
}

.xp-hero-title {
  font-family: var(--xp-font-serif);
  margin: 0;
  font-size: clamp(24px, 2.9vw, 35px);
  line-height: 1.24;
  letter-spacing: -0.02em;
  color: var(--xp-text-1);
}

.xp-hero-subtitle {
  margin: 6px 0 0;
  font-size: 15px;
  color: var(--xp-text-2);
  max-width: 620px;
  text-wrap: pretty;
}

.xp-quick-skip {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.xp-skip-link {
  display: inline-flex;
  align-items: center;
  min-height: 42px;
  padding: 0 14px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: border-color var(--xp-transition), color var(--xp-transition);
}

.xp-skip-link:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-stage {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  background: var(--xp-surface);
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-panel);
  overflow: hidden;
  box-shadow: var(--xp-shadow-sm);
}

.xp-graph-pane {
  padding: 16px 18px;
  border-right: 1px solid var(--xp-border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.xp-graph-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.xp-eq-readout {
  font-size: 17px;
  font-weight: 700;
  color: var(--xp-teal);
  font-variant-numeric: tabular-nums;
}

.xp-status-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 700;
  background: var(--xp-surface-2);
  color: var(--xp-text-1);
  border: 1px solid var(--xp-border);
}

.xp-status-chip.tangent {
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
  border-color: var(--xp-brand);
}

.xp-status-chip.noroot {
  background: var(--xp-amber-soft);
  color: var(--xp-amber);
  border-color: var(--xp-amber);
}

.xp-graph-svg {
  width: 100%;
  height: auto;
  display: block;
  background: var(--xp-bg);
  border: 1px solid var(--xp-border);
  border-radius: 12px;
}

.xp-slider-bar {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--xp-bg);
  border: 1px solid var(--xp-border);
}

.xp-slider-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.xp-step-btn {
  min-width: 48px;
  min-height: 44px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}

.xp-step-btn:hover {
  border-color: var(--xp-brand);
}

.xp-slider-row input[type='range'] {
  flex: 1;
  min-width: 90px;
  height: 36px;
  accent-color: var(--xp-brand);
  cursor: pointer;
}

.xp-reset-btn {
  min-height: 36px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}

.xp-reset-btn:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-num-bar {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.xp-num-cell {
  border-top: 2px solid var(--xp-border);
  padding-top: 6px;
  font-size: 12px;
  color: var(--xp-text-3);
  font-variant-numeric: tabular-nums;
}

.xp-num-cell strong {
  display: block;
  color: var(--xp-text-1);
  font-size: 13.5px;
  margin-top: 2px;
}

.xp-ctrl-pane {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.xp-step-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--xp-brand);
  letter-spacing: 0.04em;
  margin-bottom: 4px;
}

.xp-predict-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--xp-text-1);
  margin: 0 0 8px;
}

.xp-predict-opts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.xp-btn-choice {
  min-height: 44px;
  padding: 0 14px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-1);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}

.xp-btn-choice[aria-pressed='true'] {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: var(--xp-brand-ink);
}

.xp-feedback-note {
  margin: 8px 0 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--xp-text-2);
  padding: 10px 12px;
  border-radius: var(--xp-radius-btn);
  background: var(--xp-surface-2);
}

.xp-loop-wrap {
  border-top: 1px solid var(--xp-border);
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.xp-loop-tabs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.xp-loop-tab {
  min-height: 44px;
  padding: 6px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  color: var(--xp-text-2);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.xp-loop-tab[aria-selected='true'] {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: var(--xp-brand-ink);
}

.xp-loop-panel {
  background: var(--xp-bg);
  border: 1px solid var(--xp-border);
  border-radius: 10px;
  padding: 12px 14px;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--xp-text-2);
}

.xp-loop-panel p {
  margin: 0 0 8px;
}

.xp-loop-panel p:last-child {
  margin-bottom: 0;
}

.xp-inline-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  margin-top: 8px;
}

.xp-btn-solid {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 16px;
  border-radius: var(--xp-radius-btn);
  border: none;
  background: var(--xp-brand);
  color: var(--xp-brand-ink);
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
}

.xp-btn-solid:hover {
  background: var(--xp-brand-dark);
}

.xp-copy-status {
  font-size: 12.5px;
  color: var(--xp-text-3);
}

.xp-manual-copy {
  width: 100%;
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px solid var(--xp-amber);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 12.5px;
  resize: vertical;
}

.xp-variant-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 8px;
}

.xp-variant-input {
  width: 96px;
  min-height: 44px;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 14px;
  font-weight: 700;
}

@media (max-width: 960px) {
  .xp-stage {
    grid-template-columns: 1fr;
  }

  .xp-graph-pane {
    border-right: none;
    border-bottom: 1px solid var(--xp-border);
  }

  .xp-graph-svg {
    max-height: 250px;
  }
}

@media (max-width: 560px) {
  .xp-hero {
    padding: 16px 0 24px;
  }

  .xp-hero-inner {
    padding: 0 16px;
  }

  .xp-intro-bar {
    margin-bottom: 12px;
    gap: 10px;
  }

  .xp-hero-subtitle {
    font-size: 14px;
    line-height: 1.5;
  }

  .xp-quick-skip {
    width: 100%;
  }

  .xp-skip-link {
    flex: 1;
    justify-content: center;
    min-height: 40px;
    font-size: 12.5px;
    padding: 0 6px;
  }

  .xp-graph-pane {
    padding: 10px 12px;
    gap: 8px;
  }

  .xp-graph-svg {
    max-height: 175px;
  }

  .xp-ctrl-pane {
    padding: 12px 14px;
    gap: 12px;
  }

  .xp-loop-tabs {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
