<script setup lang="ts">
import { computed, ref } from 'vue'

type TabKey = 'quadratic' | 'derivative' | 'probability'
const activeTab = ref<TabKey>('quadratic')

// --- 1. 二次函数 y = ax^2 + bx + c ---
const qa = ref(1)
const qb = ref(-2)
const qc = ref(-3)

const qIsLinear = computed(() => Math.abs(qa.value) < 0.001)
const qDiscriminant = computed(() => qb.value * qb.value - 4 * qa.value * qc.value)
const qVertex = computed(() => {
  if (qIsLinear.value) return null
  const vx = -qb.value / (2 * qa.value)
  const vy = qa.value * vx * vx + qb.value * vx + qc.value
  return { x: vx, y: vy }
})
const qRoots = computed(() => {
  if (qIsLinear.value) {
    if (Math.abs(qb.value) < 0.001) return []
    return [-qc.value / qb.value]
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

function resetQuadratic() {
  qa.value = 1
  qb.value = -2
  qc.value = -3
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
      const y = 200 - r * 160 // 0 -> 200, 1 -> 40, 0.5 -> 120
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
})
</script>

<template>
  <div class="math-lab">
    <div class="math-tabs">
      <button
        type="button"
        class="filter-pill"
        :class="{ active: activeTab === 'quadratic' }"
        @click="activeTab = 'quadratic'"
      >
        1. 二次函数图像与参数
      </button>
      <button
        type="button"
        class="filter-pill"
        :class="{ active: activeTab === 'derivative' }"
        @click="activeTab = 'derivative'"
      >
        2. 导数与切线斜率
      </button>
      <button
        type="button"
        class="filter-pill"
        :class="{ active: activeTab === 'probability' }"
        @click="activeTab = 'probability'"
      >
        3. 抛硬币与大数定律
      </button>
    </div>

    <!-- Tab 1: 二次函数 -->
    <div v-if="activeTab === 'quadratic'" class="math-panel">
      <div class="math-grid">
        <div class="math-canvas-wrap">
          <svg viewBox="0 0 480 320" class="math-svg">
            <line x1="0" y1="160" x2="480" y2="160" stroke="#94a3b8" stroke-width="1.5" />
            <line x1="240" y1="0" x2="240" y2="320" stroke="#94a3b8" stroke-width="1.5" />
            <path :d="qPath" fill="none" stroke="#2563eb" stroke-width="2.6" />
            <circle
              v-if="qVertex"
              :cx="toSvgX(qVertex.x)"
              :cy="toSvgY(qVertex.y)"
              r="5"
              fill="#dc2626"
            />
            <circle
              v-for="(rx, i) in qRoots"
              :key="i"
              :cx="toSvgX(rx)"
              :cy="toSvgY(0)"
              r="4.5"
              fill="#059669"
            />
          </svg>
        </div>

        <div class="math-controls">
          <div class="math-formula">
            y = {{ qa.toFixed(1) }}x² {{ qb >= 0 ? '+' : '' }}{{ qb.toFixed(1) }}x {{ qc >= 0 ? '+' : '' }}{{ qc.toFixed(1) }}
          </div>
          <label class="math-slider">
            <span>二次项系数 a = <strong>{{ qa.toFixed(1) }}</strong></span>
            <input v-model.number="qa" type="range" min="-3" max="3" step="0.1" />
          </label>
          <label class="math-slider">
            <span>一次项系数 b = <strong>{{ qb.toFixed(1) }}</strong></span>
            <input v-model.number="qb" type="range" min="-8" max="8" step="0.5" />
          </label>
          <label class="math-slider">
            <span>常数项 c = <strong>{{ qc.toFixed(1) }}</strong></span>
            <input v-model.number="qc" type="range" min="-8" max="8" step="0.5" />
          </label>

          <div class="math-readout">
            <p v-if="qIsLinear" style="color: #d97706;">
              当前 a = 0，函数退化为一次函数 y = {{ qb.toFixed(1) }}x {{ qc >= 0 ? '+' : '' }}{{ qc.toFixed(1) }}。
            </p>
            <template v-else>
              <p><strong>开口方向：</strong>{{ qa > 0 ? '向上（有最小值）' : '向下（有最大值）' }}</p>
              <p><strong>对称轴：</strong>x = {{ qVertex!.x.toFixed(2) }}</p>
              <p><strong>顶点（红点）：</strong>({{ qVertex!.x.toFixed(2) }}, {{ qVertex!.y.toFixed(2) }})</p>
              <p><strong>判别式 Δ = b² - 4ac：</strong>{{ qDiscriminant.toFixed(2) }}</p>
              <p>
                <strong>实数根（绿点）：</strong>
                <span v-if="qRoots.length === 0">无实数根（与 x 轴无交点）</span>
                <span v-else>{{ qRoots.map((r) => r.toFixed(2)).join(' , ') }}</span>
              </p>
            </template>
          </div>
          <button type="button" class="filter-pill" @click="resetQuadratic">恢复默认 y = x² - 2x - 3</button>
        </div>
      </div>
    </div>

    <!-- Tab 2: 导数与切线 -->
    <div v-if="activeTab === 'derivative'" class="math-panel">
      <div class="math-grid">
        <div class="math-canvas-wrap">
          <svg viewBox="0 0 480 320" class="math-svg">
            <line x1="0" y1="160" x2="480" y2="160" stroke="#94a3b8" stroke-width="1.5" />
            <line x1="240" y1="0" x2="240" y2="320" stroke="#94a3b8" stroke-width="1.5" />
            <path :d="dCurvePath" fill="none" stroke="#2563eb" stroke-width="2.6" />
            <line
              :x1="dTangentLine.x1"
              :y1="dTangentLine.y1"
              :x2="dTangentLine.x2"
              :y2="dTangentLine.y2"
              stroke="#ea580c"
              stroke-width="2.2"
            />
            <circle
              :cx="240 + dPoint.x * 42"
              :cy="160 - dPoint.y * 32"
              r="5.5"
              fill="#dc2626"
            />
          </svg>
        </div>

        <div class="math-controls">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px;">
            <button
              type="button"
              class="filter-pill"
              :class="{ active: derivFunc === 'cubic' }"
              @click="derivFunc = 'cubic'"
            >
              f(x) = x³/3 - x
            </button>
            <button
              type="button"
              class="filter-pill"
              :class="{ active: derivFunc === 'square' }"
              @click="derivFunc = 'square'"
            >
              f(x) = 0.4x²
            </button>
          </div>
          <label class="math-slider">
            <span>切点横坐标 x₀ = <strong>{{ dx0.toFixed(2) }}</strong></span>
            <input v-model.number="dx0" type="range" min="-2.6" max="2.6" step="0.1" />
          </label>
          <div class="math-readout">
            <p><strong>切点坐标：</strong>({{ dPoint.x.toFixed(2) }}, {{ dPoint.y.toFixed(2) }})</p>
            <p><strong>导数值（切线斜率）：</strong>f'(x₀) = {{ dPoint.slope.toFixed(2) }}</p>
            <p>
              <strong>几何意义：</strong>
              <span v-if="Math.abs(dPoint.slope) < 0.05">切线几乎水平，此处附近可能是极值点（驻点）</span>
              <span v-else-if="dPoint.slope > 0">斜率为正（f'(x₀) &gt; 0），函数在该点附近单调递增</span>
              <span v-else>斜率为负（f'(x₀) &lt; 0），函数在该点附近单调递减</span>
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Tab 3: 概率模拟实验 -->
    <div v-if="activeTab === 'probability'" class="math-panel">
      <div class="math-grid">
        <div class="math-canvas-wrap">
          <svg viewBox="0 0 480 240" class="math-svg">
            <line x1="20" y1="120" x2="460" y2="120" stroke="#059669" stroke-width="1.6" stroke-dasharray="5 5" />
            <text x="24" y="114" font-size="11" fill="#059669">理论概率 0.50</text>
            <line x1="20" y1="200" x2="460" y2="200" stroke="#94a3b8" stroke-width="1.2" />
            <path v-if="probPath" :d="probPath" fill="none" stroke="#2563eb" stroke-width="2.4" />
          </svg>
        </div>

        <div class="math-controls">
          <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px;">
            <button type="button" class="filter-pill" @click="runFlips(1)">抛 1 次</button>
            <button type="button" class="filter-pill" @click="runFlips(10)">+10 次</button>
            <button type="button" class="filter-pill" @click="runFlips(100)">+100 次</button>
            <button type="button" class="filter-pill" @click="runFlips(500)">+500 次</button>
            <button type="button" class="filter-pill" @click="resetFlips">重置</button>
          </div>
          <div class="math-readout">
            <p><strong>累计试验次数 n：</strong>{{ totalFlips }}</p>
            <p><strong>正面次数 / 反面次数：</strong>{{ headsCount }} / {{ tailsCount }}</p>
            <p><strong>当前正面频率 m/n：</strong>{{ totalFlips === 0 ? '—' : headsRate.toFixed(4) }}</p>
            <p><strong>观察提示：</strong>次数较少时频率可能大幅偏离 0.50；不断点击 +100 / +500 次，蓝色折线会逐步稳定在绿色虚线（0.50）附近。</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
