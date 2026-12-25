<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'

type TimerMode = 'focus' | 'break'

const FOCUS_SECONDS = 25 * 60
const BREAK_SECONDS = 5 * 60

const mode = ref<TimerMode>('focus')
const remaining = ref(FOCUS_SECONDS)
const running = ref(false)
let timerId: ReturnType<typeof setInterval> | null = null

const totalSeconds = computed(() => (mode.value === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS))
const progress = computed(() => 1 - remaining.value / totalSeconds.value)

const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const strokeOffset = computed(() => CIRCUMFERENCE * (1 - progress.value))

const formattedTime = computed(() => {
  const m = Math.floor(remaining.value / 60)
  const s = remaining.value % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
})

function clearTimer() {
  if (timerId !== null) {
    clearInterval(timerId)
    timerId = null
  }
}

function startTimer() {
  if (running.value) return
  running.value = true
  timerId = setInterval(() => {
    if (remaining.value > 0) {
      remaining.value -= 1
    } else {
      clearTimer()
      running.value = false
    }
  }, 1000)
}

function pauseTimer() {
  clearTimer()
  running.value = false
}

function resetTimer() {
  clearTimer()
  running.value = false
  remaining.value = totalSeconds.value
}

function switchMode(next: TimerMode) {
  clearTimer()
  running.value = false
  mode.value = next
  remaining.value = next === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS
}

onUnmounted(() => {
  clearTimer()
})
</script>

<template>
  <section class="xp-hero">
    <div class="xp-hero-grid-bg" aria-hidden="true"></div>
    <div class="xp-hero-inner">
      <div class="xp-hero-left">
        <div class="xp-hero-eyebrow">XP STUDIO AI · AI 学习与实践</div>
        <h1 class="xp-hero-title">
          从认识 AI，<br />到做出第一个作品。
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
              <span class="xp-demo-label">站内可交互作品示例</span>
              <h2 class="xp-demo-title">专注番茄钟</h2>
            </div>
            <div class="xp-mode-switch" role="group" aria-label="计时模式切换">
              <button
                type="button"
                class="xp-mode-btn"
                :class="{ active: mode === 'focus' }"
                @click="switchMode('focus')"
              >
                专注 25m
              </button>
              <button
                type="button"
                class="xp-mode-btn"
                :class="{ active: mode === 'break' }"
                @click="switchMode('break')"
              >
                休息 5m
              </button>
            </div>
          </div>

          <div class="xp-timer-body">
            <div class="xp-ring-wrap">
              <svg viewBox="0 0 132 132" class="xp-ring-svg" aria-hidden="true">
                <circle
                  cx="66"
                  cy="66"
                  :r="RADIUS"
                  fill="none"
                  stroke="var(--xp-border)"
                  stroke-width="7"
                />
                <circle
                  cx="66"
                  cy="66"
                  :r="RADIUS"
                  fill="none"
                  :stroke="mode === 'focus' ? 'var(--xp-brand)' : 'var(--xp-teal)'"
                  stroke-width="7"
                  stroke-linecap="round"
                  :stroke-dasharray="CIRCUMFERENCE"
                  :stroke-dashoffset="strokeOffset"
                  transform="rotate(-90 66 66)"
                />
              </svg>
              <div class="xp-ring-time">
                <span class="xp-time-digits">{{ formattedTime }}</span>
                <span class="xp-time-status">
                  {{ running ? (mode === 'focus' ? '专注进行中' : '休息进行中') : (mode === 'focus' ? '准备专注' : '准备休息') }}
                </span>
              </div>
            </div>

            <div class="xp-timer-controls">
              <button
                v-if="!running"
                type="button"
                class="xp-ctrl-btn primary"
                @click="startTimer"
              >
                开始
              </button>
              <button
                v-else
                type="button"
                class="xp-ctrl-btn primary"
                @click="pauseTimer"
              >
                暂停
              </button>
              <button type="button" class="xp-ctrl-btn" @click="resetTimer">
                重置
              </button>
            </div>
          </div>

          <div class="xp-demo-foot">
            <span>零基础也能用 AI 做出的单页小工具</span>
            <a href="/kb/02-quick-start">查看制作教程 →</a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.xp-hero {
  position: relative;
  border-bottom: 1px solid var(--xp-border);
  background: var(--xp-surface);
  overflow: hidden;
}

.xp-hero-grid-bg {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(37, 99, 235, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(37, 99, 235, 0.045) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: radial-gradient(ellipse 80% 70% at 65% 40%, #000 35%, transparent 100%);
  pointer-events: none;
}

.xp-hero-inner {
  position: relative;
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 48px 24px 52px;
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 40px;
  align-items: center;
}

.xp-hero-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--xp-brand);
  background: var(--xp-brand-soft);
  padding: 5px 11px;
  border-radius: 6px;
  margin-bottom: 16px;
}

.xp-hero-title {
  margin: 0 0 16px;
  font-size: clamp(32px, 4.2vw, 50px);
  font-weight: 800;
  line-height: 1.18;
  letter-spacing: -0.025em;
  color: var(--xp-text-1);
}

.xp-hero-subtitle {
  margin: 0 0 28px;
  font-size: clamp(16px, 1.5vw, 18.5px);
  line-height: 1.7;
  color: var(--xp-text-2);
  max-width: 520px;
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
  color: #ffffff !important;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none !important;
  transition: background var(--xp-transition), transform var(--xp-transition);
}

.xp-btn-primary:hover {
  background: var(--xp-brand-dark);
  transform: translateY(-1px);
}

.dark .xp-btn-primary {
  color: #0b1120 !important;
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
  color: var(--xp-text-1) !important;
  font-size: 15px;
  font-weight: 500;
  text-decoration: none !important;
  transition: border-color var(--xp-transition), color var(--xp-transition);
}

.xp-btn-secondary:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand) !important;
}

.xp-hero-text-link {
  font-size: 14.5px;
  font-weight: 500;
  color: var(--xp-text-2) !important;
  text-decoration: none !important;
  padding: 8px 4px;
}

.xp-hero-text-link:hover {
  color: var(--xp-brand) !important;
}

.xp-demo-card {
  border-radius: var(--xp-radius-panel);
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  padding: 22px;
  box-shadow: var(--xp-shadow-md);
}

.xp-demo-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.xp-demo-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--xp-text-3);
  margin-bottom: 2px;
}

.xp-demo-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-mode-switch {
  display: inline-flex;
  padding: 3px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-mode-btn {
  border: none;
  background: transparent;
  color: var(--xp-text-2);
  font-size: 12.5px;
  font-weight: 500;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: all var(--xp-transition);
}

.xp-mode-btn.active {
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
  font-weight: 600;
}

.xp-timer-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 0 14px;
}

.xp-ring-wrap {
  position: relative;
  width: 148px;
  height: 148px;
}

.xp-ring-svg {
  width: 100%;
  height: 100%;
}

.xp-ring-time {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.xp-time-digits {
  font-size: 28px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--xp-text-1);
  line-height: 1.1;
}

.xp-time-status {
  font-size: 12px;
  color: var(--xp-text-3);
  margin-top: 4px;
}

.xp-timer-controls {
  display: flex;
  gap: 10px;
  margin-top: 14px;
}

.xp-ctrl-btn {
  min-width: 76px;
  min-height: 38px;
  padding: 0 16px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--xp-transition);
}

.xp-ctrl-btn:hover {
  border-color: var(--xp-brand);
}

.xp-ctrl-btn.primary {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: #ffffff;
}

.dark .xp-ctrl-btn.primary {
  color: #0b1120;
}

.xp-demo-foot {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--xp-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--xp-text-3);
}

.xp-demo-foot a {
  color: var(--xp-brand);
  font-weight: 600;
  text-decoration: none;
}

.xp-demo-foot a:hover {
  text-decoration: underline;
}

@media (max-width: 900px) {
  .xp-hero-inner {
    grid-template-columns: 1fr;
    padding: 32px 20px 36px;
    gap: 28px;
  }
}
</style>
