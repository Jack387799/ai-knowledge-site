<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { apiRequest, useSession } from '../lib/api'

type TabKey = 'quadratic' | 'derivative' | 'probability'
const activeTab = ref<TabKey>('quadratic')

// --- 1. 二次函数 y = ax^2 + bx + c ---
const qa = ref(1)
const qb = ref(-2)
const qc = ref(-3)

const isZero = (v: number) => Math.abs(v) < 0.001

const qCase = computed<'quadratic' | 'linear' | 'constant-zero' | 'constant-nonzero'>(() => {
  if (!isZero(qa.value)) return 'quadratic'
  if (!isZero(qb.value)) return 'linear'
  return isZero(qc.value) ? 'constant-zero' : 'constant-nonzero'
})

const qDiscriminant = computed(() => qb.value * qb.value - 4 * qa.value * qc.value)

const qVertex = computed(() => {
  if (qCase.value !== 'quadratic') return null
  const vx = -qb.value / (2 * qa.value)
  const vy = qa.value * vx * vx + qb.value * vx + qc.value
  return { x: vx, y: vy }
})

const qRoots = computed(() => {
  if (qCase.value === 'linear') {
    return [-qc.value / qb.value]
  }
  if (qCase.value === 'constant-zero' || qCase.value === 'constant-nonzero') {
    return []
  }
  const d = qDiscriminant.value
  if (d < -1e-6) return []
  if (Math.abs(d) <= 1e-6) return [-qb.value / (2 * qa.value)]
  const sqrtD = Math.sqrt(d)
  return [
    (-qb.value - sqrtD) / (2 * qa.value),
    (-qb.value + sqrtD) / (2 * qa.value)
  ]
})

function toSvgX(x: number) {
  return 240 + x * 24 // [-10, 10] -> [0, 480]
}
function toSvgY(y: number) {
  return 160 - y * 16 // [-10, 10] -> [320, 0]
}

const gridLinesX = [-8, -6, -4, -2, 2, 4, 6, 8]
const gridLinesY = [-8, -6, -4, -2, 2, 4, 6, 8]

const qPath = computed(() => {
  const pts: string[] = []
  for (let px = -10; px <= 10; px += 0.2) {
    const py = qa.value * px * px + qb.value * px + qc.value
    const sx = toSvgX(px).toFixed(1)
    const sy = Math.max(-40, Math.min(360, toSvgY(py))).toFixed(1)
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx},${sy}`)
  }
  return pts.join(' ')
})

function setQuadraticPreset(a: number, b: number, c: number) {
  qa.value = a
  qb.value = b
  qc.value = c
}

// --- 2. 导数与切线动态关系 ---
const derivFunc = ref<'cubic' | 'square'>('cubic')
const dx0 = ref(1)

function fVal(x: number) {
  return derivFunc.value === 'cubic' ? (x * x * x) / 3 - x : 0.4 * x * x
}
function fPrime(x: number) {
  return derivFunc.value === 'cubic' ? x * x - 1 : 0.8 * x
}

const dPoint = computed(() => ({
  x: dx0.value,
  y: fVal(dx0.value),
  slope: fPrime(dx0.value)
}))

const dCurvePath = computed(() => {
  const pts: string[] = []
  for (let px = -5; px <= 5; px += 0.1) {
    const sx = 240 + px * 42
    const sy = 160 - fVal(px) * 32
    pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx.toFixed(1)},${Math.max(-40, Math.min(360, sy)).toFixed(1)}`)
  }
  return pts.join(' ')
})

const dTangentLine = computed(() => {
  const x0 = dx0.value
  const y0 = fVal(x0)
  const k = fPrime(x0)
  const x1 = x0 - 2.4
  const y1 = y0 + k * (x1 - x0)
  const x2 = x0 + 2.4
  const y2 = y0 + k * (x2 - x0)
  return {
    x1: 240 + x1 * 42,
    y1: 160 - y1 * 32,
    x2: 240 + x2 * 42,
    y2: 160 - y2 * 32
  }
})

// --- 3. 概率模拟实验（抛均匀硬币） ---
const totalFlips = ref(0)
const headsCount = ref(0)
const historyRates = ref<number[]>([])

const tailsCount = computed(() => totalFlips.value - headsCount.value)
const headsRate = computed(() => (totalFlips.value === 0 ? 0 : headsCount.value / totalFlips.value))

function runFlips(n: number) {
  let h = 0
  for (let i = 0; i < n; i++) {
    if (Math.random() < 0.5) h++
  }
  totalFlips.value += n
  headsCount.value += h
  const nextHist = [...historyRates.value, headsCount.value / totalFlips.value]
  historyRates.value = nextHist.slice(-40)
}

function resetFlips() {
  totalFlips.value = 0
  headsCount.value = 0
  historyRates.value = []
}

const probPath = computed(() => {
  if (historyRates.value.length === 0) return ''
  return historyRates.value
    .map((r, idx) => {
      const x = historyRates.value.length === 1 ? 240 : (idx / (historyRates.value.length - 1)) * 440 + 20
      const y = 200 - r * 160
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
})

// --- 4. 实验记录与学习笔记保存 ---
interface SavedMathExp {
  id: string
  experiment_key: string
  title: string
  params_json: string
  notes: string
  is_completed: number
  updated_at: string
}

const EXP_LOCAL_KEY = 'xp_studio_math_experiments_v1'
const { user, refreshSession } = useSession()
const expNotes = ref('')
const expCompleted = ref(false)
const savedExps = ref<SavedMathExp[]>([])
const expToast = ref('')
const expLoading = ref(true)
const expError = ref('')
const expSaving = ref(false)

function showExpToast(msg: string) {
  expToast.value = msg
  setTimeout(() => {
    if (expToast.value === msg) expToast.value = ''
  }, 2400)
}

function polynomialTitle() {
  const terms: string[] = []
  for (const [value, variable] of [[qa.value, 'x²'], [qb.value, 'x'], [qc.value, '']] as const) {
    if (isZero(value)) continue
    const sign = value < 0 ? '−' : terms.length ? '+' : ''
    const magnitude = variable && Math.abs(value) === 1 ? '' : Math.abs(value)
    terms.push(sign + magnitude + variable)
  }
  const name = qCase.value === 'quadratic' ? '二次函数' : qCase.value === 'linear' ? '一次函数' : '常值函数'
  return `${name} y=${terms.join('') || '0'}`
}

function currentParamsPayload() {
  if (activeTab.value === 'quadratic') {
    return {
      key: 'quadratic',
      title: polynomialTitle(),
      params: { qa: qa.value, qb: qb.value, qc: qc.value }
    }
  }
  if (activeTab.value === 'derivative') {
    return {
      key: 'derivative',
      title: `导数切线 (${derivFunc.value}, x0=${dx0.value})`,
      params: { derivFunc: derivFunc.value, dx0: dx0.value }
    }
  }
  return {
    key: 'probability',
    title: `概率模拟 (${totalFlips.value}次, 正面率${(headsRate.value * 100).toFixed(1)}%)`,
    params: { totalFlips: totalFlips.value, headsCount: headsCount.value, history: historyRates.value }
  }
}

async function loadSavedExperiments() {
  expLoading.value = true
  expError.value = ''
  const u = await refreshSession()
  if (u) {
    const res = await apiRequest<{ items: SavedMathExp[] }>('/api/edu/experiments')
    if (res.ok) savedExps.value = res.data.items
    else expError.value = res.message
    expLoading.value = false
    return
  }
  expLoading.value = false
  try {
    const raw = localStorage.getItem(EXP_LOCAL_KEY)
    const list = raw ? JSON.parse(raw) : []
    savedExps.value = Array.isArray(list) ? list : []
  } catch {
    savedExps.value = []
  }
}

async function saveCurrentExperiment() {
  if (expSaving.value || expLoading.value || expError.value) return
  expSaving.value = true
  try {
    await persistExperiment()
  } finally {
    expSaving.value = false
  }
}

async function persistExperiment() {
  const cur = currentParamsPayload()
  const paramsJson = JSON.stringify(cur.params)
  if (user.value) {
    const res = await apiRequest<{ item: SavedMathExp }>('/api/edu/experiments', {
      method: 'POST',
      body: JSON.stringify({
        experimentKey: cur.key,
        title: cur.title,
        paramsJson,
        notes: expNotes.value.trim(),
        isCompleted: expCompleted.value
      })
    })
    if (!res.ok) {
      showExpToast(res.message)
      return
    }
    savedExps.value.unshift(res.data.item)
    showExpToast('实验参数与笔记已保存到云端账户')
  } else {
    const item: SavedMathExp = {
      id: `local-${Date.now()}`,
      experiment_key: cur.key,
      title: cur.title,
      params_json: paramsJson,
      notes: expNotes.value.trim(),
      is_completed: expCompleted.value ? 1 : 0,
      updated_at: new Date().toISOString()
    }
    savedExps.value.unshift(item)
    try {
      localStorage.setItem(EXP_LOCAL_KEY, JSON.stringify(savedExps.value.slice(0, 30)))
    } catch {
      showExpToast('本机写入失败，请复制笔记留存')
      return
    }
    showExpToast('已保存到本机浏览器')
  }
}

function restoreExperiment(exp: SavedMathExp) {
  try {
    const p = JSON.parse(exp.params_json) as Record<string, unknown>
    if (exp.experiment_key === 'quadratic') {
      activeTab.value = 'quadratic'
      if (typeof p.qa === 'number') qa.value = p.qa
      if (typeof p.qb === 'number') qb.value = p.qb
      if (typeof p.qc === 'number') qc.value = p.qc
    } else if (exp.experiment_key === 'derivative') {
      activeTab.value = 'derivative'
      if (p.derivFunc === 'cubic' || p.derivFunc === 'square') derivFunc.value = p.derivFunc
      else if (p.derivFunc === 'quad') derivFunc.value = 'square'
      if (typeof p.dx0 === 'number') dx0.value = p.dx0
    } else if (exp.experiment_key === 'probability') {
      activeTab.value = 'probability'
      if (typeof p.totalFlips === 'number') totalFlips.value = p.totalFlips
      if (typeof p.headsCount === 'number') headsCount.value = p.headsCount
      historyRates.value = Array.isArray(p.history)
        ? p.history.filter(v => typeof v === 'number' && v >= 0 && v <= 1).slice(-40)
        : totalFlips.value ? [headsRate.value] : []
    }
    expNotes.value = exp.notes || ''
    expCompleted.value = exp.is_completed === 1
    showExpToast(`已恢复实验：${exp.title}`)
  } catch {
    showExpToast('参数解析失败')
  }
}

async function deleteExperiment(id: string) {
  if (user.value) {
    const res = await apiRequest(`/api/edu/experiments/${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (!res.ok) {
      showExpToast(res.message)
      return
    }
  }
  savedExps.value = savedExps.value.filter((e) => e.id !== id)
  if (!user.value) {
    try {
      localStorage.setItem(EXP_LOCAL_KEY, JSON.stringify(savedExps.value))
    } catch {
      showExpToast('本机存储不可用，刷新后记录可能仍在')
      return
    }
  }
  showExpToast('已删除实验记录')
}

onMounted(loadSavedExperiments)
</script>

<template>
  <div class="xp-math-lab">
    <div class="xp-math-tabs" role="group" aria-label="数学实验切换">
      <button
        type="button"
        :aria-pressed="activeTab === 'quadratic'"
        class="xp-pill"
        :class="{ active: activeTab === 'quadratic' }"
        @click="activeTab = 'quadratic'"
      >
        二次函数
      </button>
      <button
        type="button"
        :aria-pressed="activeTab === 'derivative'"
        class="xp-pill"
        :class="{ active: activeTab === 'derivative' }"
        @click="activeTab = 'derivative'"
      >
        导数切线
      </button>
      <button
        type="button"
        :aria-pressed="activeTab === 'probability'"
        class="xp-pill"
        :class="{ active: activeTab === 'probability' }"
        @click="activeTab = 'probability'"
      >
        抛硬币
      </button>
    </div>

    <!-- Tab 1: 二次函数 -->
    <div v-if="activeTab === 'quadratic'" class="xp-math-panel">
      <div class="xp-math-grid">
        <div class="xp-math-controls">
          <div class="xp-math-formula">
            y = {{ qa.toFixed(1) }}x² {{ qb >= 0 ? '+' : '' }}{{ qb.toFixed(1) }}x {{ qc >= 0 ? '+' : '' }}{{ qc.toFixed(1) }}
          </div>
          <label class="xp-slider">
            <span>二次项系数 a = <strong>{{ qa.toFixed(1) }}</strong></span>
            <input v-model.number="qa" type="range" min="-3" max="3" step="0.1" />
          </label>
          <label class="xp-slider">
            <span>一次项系数 b = <strong>{{ qb.toFixed(1) }}</strong></span>
            <input v-model.number="qb" type="range" min="-8" max="8" step="0.5" />
          </label>
          <label class="xp-slider">
            <span>常数项 c = <strong>{{ qc.toFixed(1) }}</strong></span>
            <input v-model.number="qc" type="range" min="-8" max="8" step="0.5" />
          </label>

          <div class="xp-presets">
            <button type="button" class="xp-preset-btn" @click="setQuadraticPreset(1, -2, -3)">两实根</button>
            <button type="button" class="xp-preset-btn" @click="setQuadraticPreset(1, -2, 1)">唯一重根 (Δ=0)</button>
            <button type="button" class="xp-preset-btn" @click="setQuadraticPreset(1, 0, 2)">无实根 (Δ&lt;0)</button>
            <button type="button" class="xp-preset-btn" @click="setQuadraticPreset(0, 1, -2)">退化为一次函数</button>
            <button type="button" class="xp-preset-btn" @click="setQuadraticPreset(0, 0, 2)">常值函数</button>
          </div>
        </div>

        <div class="xp-math-canvas-wrap">
          <svg viewBox="0 0 480 320" class="xp-math-svg" role="img" aria-label="二次函数图像">
            <line v-for="gx in gridLinesX" :key="'gx' + gx" :x1="toSvgX(gx)" y1="0" :x2="toSvgX(gx)" y2="320" stroke="var(--xp-border)" stroke-width="1" />
            <line v-for="gy in gridLinesY" :key="'gy' + gy" x1="0" :y1="toSvgY(gy)" x2="480" :y2="toSvgY(gy)" stroke="var(--xp-border)" stroke-width="1" />
            <line x1="0" y1="160" x2="480" y2="160" stroke="#94a3b8" stroke-width="1.5" />
            <line x1="240" y1="0" x2="240" y2="320" stroke="#94a3b8" stroke-width="1.5" />
            <text x="466" y="154" font-size="15" fill="var(--xp-text-2)">x</text>
            <text x="246" y="16" font-size="15" fill="var(--xp-text-2)">y</text>
            <path :d="qPath" fill="none" stroke="var(--xp-brand)" stroke-width="2.6" />
            <circle v-if="qVertex" :cx="toSvgX(qVertex.x)" :cy="toSvgY(qVertex.y)" r="5" fill="#dc2626" />
            <circle v-for="(rx, i) in qRoots" :key="i" :cx="toSvgX(rx)" :cy="toSvgY(0)" r="4.5" fill="var(--xp-teal)" />
          </svg>
        </div>
      </div>

      <div class="xp-math-conclusion">
        <div v-if="qCase === 'linear'" class="xp-conclusion-warn">
          <strong>当前为一次函数：</strong>因为 a = 0 且 b ≠ 0，图像是一条直线 y = {{ qb.toFixed(1) }}x {{ qc >= 0 ? '+' : '' }}{{ qc.toFixed(1) }}，与 x 轴交点为 x = {{ qRoots[0].toFixed(2) }}。
        </div>
        <div v-else-if="qCase === 'constant-zero'" class="xp-conclusion-warn">
          <strong>当前为常值函数 y = 0：</strong>因为 a = 0, b = 0, c = 0，图像与 x 轴完全重合，有无穷多个零点。
        </div>
        <div v-else-if="qCase === 'constant-nonzero'" class="xp-conclusion-warn">
          <strong>当前为常值函数 y = {{ qc.toFixed(1) }}：</strong>因为 a = 0, b = 0, c ≠ 0，图像是一条平行于 x 轴的水平线，与 x 轴没有交点（无实数根）。
        </div>
        <div v-else class="xp-conclusion-grid">
          <div><strong>开口方向：</strong>{{ qa > 0 ? '向上（有最小值）' : '向下（有最大值）' }}</div>
          <div><strong>对称轴：</strong>x = {{ qVertex!.x.toFixed(2) }}</div>
          <div><strong>顶点（红点）：</strong>({{ qVertex!.x.toFixed(2) }}, {{ qVertex!.y.toFixed(2) }})</div>
          <div><strong>判别式 Δ = b² - 4ac：</strong>{{ qDiscriminant.toFixed(2) }}</div>
          <div>
            <strong>实数根（蓝点）：</strong>
            <span v-if="qRoots.length === 0">无实数根（与 x 轴无交点）</span>
            <span v-else>{{ qRoots.map((r) => r.toFixed(2)).join(' , ') }}</span>
          </div>
          <div v-if="Math.abs(qVertex!.x) > 5.5 || Math.abs(qVertex!.y) > 5.5" style="color: var(--xp-amber); font-weight: 600;">
            视口提示：当前顶点或根位于标准坐标系 [-6, 6] 范围之外，请以右侧/上方数值为准。
          </div>
        </div>
        <p class="xp-guide-q">
          引导思考：固定 a = 1、c = -3，只拖动 b 滑块时，红点（顶点）的运动轨迹是一条什么形状的曲线？
        </p>
      </div>
    </div>

    <!-- Tab 2: 导数与切线 -->
    <div v-if="activeTab === 'derivative'" class="xp-math-panel">
      <div class="xp-math-grid">
        <div class="xp-math-controls">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px;">
            <button type="button" class="xp-pill" :class="{ active: derivFunc === 'cubic' }" @click="derivFunc = 'cubic'">
              f(x) = x³/3 - x
            </button>
            <button type="button" class="xp-pill" :class="{ active: derivFunc === 'square' }" @click="derivFunc = 'square'">
              f(x) = 0.4x²
            </button>
          </div>
          <label class="xp-slider">
            <span>切点横坐标 x₀ = <strong>{{ dx0.toFixed(2) }}</strong></span>
            <input v-model.number="dx0" type="range" min="-2.5" max="2.5" step="0.1" />
          </label>
          <div class="xp-presets">
            <button type="button" class="xp-preset-btn" @click="dx0 = -1">x₀ = -1</button>
            <button type="button" class="xp-preset-btn" @click="dx0 = 0">x₀ = 0</button>
            <button type="button" class="xp-preset-btn" @click="dx0 = 1">x₀ = 1</button>
          </div>
        </div>

        <div class="xp-math-canvas-wrap">
          <svg viewBox="0 0 480 320" class="xp-math-svg" role="img" aria-label="导数与切线图像">
            <line x1="0" y1="160" x2="480" y2="160" stroke="#94a3b8" stroke-width="1.5" />
            <line x1="240" y1="0" x2="240" y2="320" stroke="#94a3b8" stroke-width="1.5" />
            <path :d="dCurvePath" fill="none" stroke="var(--xp-brand)" stroke-width="2.6" />
            <line :x1="dTangentLine.x1" :y1="dTangentLine.y1" :x2="dTangentLine.x2" :y2="dTangentLine.y2" stroke="#ea580c" stroke-width="2.2" />
            <circle :cx="240 + dPoint.x * 42" :cy="160 - dPoint.y * 32" r="5.5" fill="#dc2626" />
          </svg>
        </div>
      </div>

      <div class="xp-math-conclusion">
        <div class="xp-conclusion-grid">
          <div><strong>切点坐标：</strong>({{ dPoint.x.toFixed(2) }}, {{ dPoint.y.toFixed(2) }})</div>
          <div><strong>导数值（切线斜率）：</strong>f'(x₀) = {{ dPoint.slope.toFixed(2) }}</div>
          <div>
            <strong>单调性结论：</strong>
            <span v-if="Math.abs(dPoint.slope) < 0.05">切线水平，此处为驻点（极值候选点）</span>
            <span v-else-if="dPoint.slope > 0">f'(x₀) &gt; 0，函数在该点附近单调递增</span>
            <span v-else>f'(x₀) &lt; 0，函数在该点附近单调递减</span>
          </div>
        </div>
        <p v-if="derivFunc === 'cubic'" class="xp-guide-q">
          引导思考：对于 f(x) = x³/3 - x，为什么在 x₀ = -1 和 x₀ = 1 两处切线都是水平的，但一个是极大值、一个是极小值？
        </p>
        <p v-else class="xp-guide-q">
          引导思考：对于 f(x) = 0.4x²，当 x₀ 从负半轴经过 0 移动到正半轴时，切线斜率 f'(x₀) = 0.8x₀ 如何从负变零再变正？
        </p>
      </div>
    </div>

    <!-- Tab 3: 概率模拟实验 -->
    <div v-if="activeTab === 'probability'" class="xp-math-panel">
      <div class="xp-math-grid">
        <div class="xp-math-controls">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px;">
            <button type="button" class="xp-pill" @click="runFlips(1)">抛 1 次</button>
            <button type="button" class="xp-pill" @click="runFlips(10)">+10 次</button>
            <button type="button" class="xp-pill" @click="runFlips(100)">+100 次</button>
            <button type="button" class="xp-pill" @click="runFlips(500)">+500 次</button>
            <button type="button" class="xp-pill xp-pill-clear" @click="resetFlips">重置</button>
          </div>
          <div class="xp-conclusion-grid">
            <div><strong>累计试验次数 n：</strong>{{ totalFlips }}</div>
            <div><strong>正面 / 反面：</strong>{{ headsCount }} / {{ tailsCount }}</div>
            <div><strong>正面频率 m/n：</strong>{{ totalFlips === 0 ? '—' : headsRate.toFixed(4) }}</div>
          </div>
        </div>

        <div class="xp-math-canvas-wrap">
          <svg viewBox="0 0 480 240" class="xp-math-svg" role="img" aria-label="抛硬币频率收敛折线图">
            <line x1="20" y1="120" x2="460" y2="120" stroke="var(--xp-teal)" stroke-width="1.6" stroke-dasharray="5 5" />
            <text x="24" y="114" font-size="15" fill="var(--xp-teal)">理论概率 0.50</text>
            <text x="20" y="225" font-size="15" fill="var(--xp-text-3)">横轴：实验点击批次（非等比例累计样本量）</text>
            <line x1="20" y1="200" x2="460" y2="200" stroke="#94a3b8" stroke-width="1.2" />
            <path v-if="probPath" :d="probPath" fill="none" stroke="var(--xp-brand)" stroke-width="2.4" />
            <circle v-if="historyRates.length === 1" cx="240" :cy="200 - historyRates[0] * 160" r="4.5" fill="var(--xp-brand)" />
          </svg>
        </div>
      </div>

      <div class="xp-math-conclusion">
        <p class="xp-guide-q" style="margin-top: 0;">
          引导思考：连续点击多次 +100 / +500 后，为什么频率折线会逐渐贴近虚线 0.50，但又不会每次都精确等于 0.5000？
        </p>
      </div>
    </div>

    <!-- 实验收藏与笔记面板 -->
    <div class="xp-exp-notebook">
      <div class="xp-exp-head">
        <strong>保存当前实验参数与学习笔记</strong>
        <span>{{ user ? '已登录：保存至云端账户' : '未登录：保存至本机浏览器' }}</span>
      </div>
      <textarea
        aria-label="实验笔记"
        v-model="expNotes"
        rows="2"
        maxlength="1000"
        placeholder="记录你的观察结论（例如：当 Δ=0 时抛物线顶点恰好落在 x 轴上）"
      />
      <div class="xp-exp-actions">
        <label class="xp-exp-check">
          <input v-model="expCompleted" type="checkbox" />
          标记该实验已完成探究
        </label>
        <button type="button" class="xp-exp-save" :disabled="expLoading || expSaving || !!expError" @click="saveCurrentExperiment">{{ expSaving ? '保存中…' : '保存实验记录' }}</button>
      </div>
      <div v-if="expLoading" class="xp-empty" role="status">正在读取笔记…</div>
      <div v-else-if="expError" class="xp-empty" role="alert">{{ expError }} <button @click="loadSavedExperiments">重试</button></div>
      <div v-else-if="!savedExps.length" class="xp-empty">还没有笔记。保存一组参数，稍后可以恢复图像。</div>
      <div v-if="expToast" role="status" class="xp-exp-toast">{{ expToast }}</div>

      <div v-if="savedExps.length > 0" class="xp-exp-list">
        <div v-for="exp in savedExps" :key="exp.id" class="xp-exp-item">
          <div>
            <strong>{{ exp.title }}</strong>
            <span v-if="exp.is_completed === 1" class="xp-exp-done">已完成</span>
            <p v-if="exp.notes">{{ exp.notes }}</p>
          </div>
          <div class="xp-exp-btns">
            <button type="button" @click="restoreExperiment(exp)">恢复参数</button>
            <button type="button" class="del" @click="deleteExperiment(exp.id)">删除</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-math-lab {
  margin: 20px 0 28px;
  padding: 0;
  background: transparent;
}

.xp-math-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--xp-border);
}

.xp-math-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 0;
  align-items: stretch;
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-panel);
  background: var(--xp-surface);
  overflow: hidden;
  box-shadow: var(--xp-shadow-sm);
}

.xp-math-controls {
  padding: 20px;
  border-right: 1px solid var(--xp-border);
  background: var(--xp-bg);
}

.xp-math-formula {
  font-size: 16px;
  font-weight: 700;
  color: var(--xp-brand);
  margin-bottom: 14px;
}

.xp-slider {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
  font-size: 13.5px;
  color: var(--xp-text-1);
}

.xp-slider input[type='range'] {
  width: 100%;
  accent-color: var(--xp-brand);
}

.xp-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

.xp-preset-btn {
  padding: 6px 12px;
  border-radius: 7px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--xp-transition);
}

.xp-preset-btn:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
  background: var(--xp-brand-soft);
}

.xp-math-canvas-wrap {
  background: var(--xp-surface);
  padding: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.xp-math-svg {
  width: 100%;
  height: auto;
  display: block;
}

.xp-math-conclusion {
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-conclusion-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 8px 16px;
  font-size: 13.5px;
  color: var(--xp-text-2);
}

.xp-conclusion-warn {
  font-size: 14px;
  color: #b45309;
}

.dark .xp-conclusion-warn {
  color: #fbbf24;
}

.xp-guide-q {
  margin: 10px 0 0 !important;
  font-size: 13.5px !important;
  color: var(--xp-teal) !important;
  font-weight: 500;
}

.xp-exp-notebook {
  margin-top: 18px;
  padding: 16px 18px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  display: grid;
  gap: 10px;
}
.xp-exp-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
.xp-exp-head span { font-size: 12.5px; color: var(--xp-text-3); }
.xp-exp-notebook textarea { width: 100%; padding: 8px 10px; border-radius: 8px; border: 1px solid var(--xp-border); background: var(--xp-surface); color: var(--xp-text-1); font-size: 13.5px; }
.xp-exp-actions { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
.xp-exp-check { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; cursor: pointer; }
.xp-exp-save { padding: 7px 14px; border-radius: 8px; border: none; background: var(--xp-brand); color: var(--xp-brand-ink); font-size: 13.5px; font-weight: 600; cursor: pointer; }
.xp-exp-toast { font-size: 13px; color: var(--xp-brand); font-weight: 600; }
.xp-exp-list { display: grid; gap: 8px; margin-top: 6px; }
.xp-exp-item { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 12px; border-radius: 9px; border: 1px solid var(--xp-border); background: var(--xp-surface); }
.xp-exp-item p { margin: 4px 0 0 !important; font-size: 13px !important; color: var(--xp-text-2); }
.xp-exp-done { margin-left: 8px; font-size: 11.5px; padding: 2px 7px; border-radius: 999px; background: var(--xp-brand-soft); color: var(--xp-brand); }
.xp-exp-btns { display: flex; gap: 6px; }
.xp-exp-btns button { padding: 5px 10px; border-radius: 7px; border: 1px solid var(--xp-border); background: var(--xp-bg); color: var(--xp-text-1); font-size: 12.5px; cursor: pointer; }
.xp-exp-btns button.del { color: #b91c1c; border-color: #fecaca; }

@media (max-width: 820px) {
  .xp-math-grid {
    grid-template-columns: minmax(0,1fr);
  }
  .xp-math-canvas-wrap { grid-row:1; padding:8px; }
  .xp-math-tabs { gap:6px; }
  .xp-math-tabs button { flex:1; padding-inline:4px; }
  .xp-slider { display:grid; grid-template-columns: 145px 1fr; align-items:center; margin:0; }
  .xp-math-controls {
    padding:14px;
    border-right: none;
    border-bottom: 1px solid var(--xp-border);
  }
}
</style>
