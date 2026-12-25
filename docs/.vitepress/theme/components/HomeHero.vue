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
    <div class="xp-hero-ambient" aria-hidden="true"></div>
    <div class="xp-hero-inner">
      <div class="xp-hero-left">
        <div class="xp-hero-eyebrow">
          <span class="xp-eyebrow-dot" aria-hidden="true"></span>
          XP STUDIO AI · AI 学习与实践
        </div>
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
            <div class="xp-demo-title-wrap">
              <div class="xp-demo-label-row">
                <span class="xp-status-dot" :class="{ active: running }" aria-hidden="true"></span>
                <span class="xp-demo-label">站内可交互作品示例</span>
              </div>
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
                  stroke-width="6.5"
                />
                <circle
                  cx="66"
                  cy="66"
                  :r="RADIUS"
                  fill="none"
                  :stroke="mode === 'focus' ? 'var(--xp-brand)' : 'var(--xp-teal)'"
                  stroke-width="6.5"
                  stroke-linecap="round"
                  :stroke-dasharray="CIRCUMFERENCE"
                  :stroke-dashoffset="strokeOffset"
                  transform="rotate(-90 66 66)"
                  class="xp-ring-progress"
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
    linear-gradient(to right, rgba(15, 23, 42, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 23, 42, 0.035) 1px, transparent 1px);
  background-size: 40px 40px;
  mask-image: radial-gradient(ellipse 85% 75% at 62% 38%, #000 30%, transparent 100%);
  pointer-events: none;
}

.dark .xp-hero-grid-bg {
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
}

.xp-hero-ambient {
  position: absolute;
  top: -140px;
  right: 8%;
  width: 520px;
  height: 420px;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.07) 0%, rgba(15, 118, 110, 0.03) 45%, transparent 72%);
  pointer-events: none;
}

.xp-hero-inner {
  position: relative;
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 56px 24px 60px;
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 44px;
  align-items: center;
}

.xp-hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.07em;
  color: var(--xp-brand);
  background: var(--xp-brand-soft);
  border: 1px solid rgba(37, 99, 235, 0.16);
  padding: 5px 12px;
  border-radius: 999px;
  margin-bottom: 18px;
}

.xp-eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--xp-brand);
}

.xp-hero-title {
  margin: 0 0 18px;
  font-size: clamp(32px, 4.1vw, 52px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
  color: var(--xp-text-1);
}

.xp-hero-accent {
  color: var(--xp-brand);
}

.xp-hero-subtitle {
  margin: 0 0 30px;
  font-size: clamp(15.5px, 1.45vw, 18px);
  line-height: 1.72;
  color: var(--xp-text-2);
  max-width: 500px;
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
  color: #ffffff;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.12);
  transition: background var(--xp-transition), transform var(--xp-transition), box-shadow var(--xp-transition);
}

.xp-btn-primary:hover {
  background: var(--xp-brand-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.22);
}

.dark .xp-btn-primary,
.dark .xp-ctrl-btn.primary {
  color: #09111f;
  font-weight: 700;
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
  transition: border-color var(--xp-transition), background var(--xp-transition), transform var(--xp-transition);
}

.xp-btn-secondary:hover {
  border-color: var(--xp-text-3);
  background: var(--xp-bg);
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
  transition: color var(--xp-transition);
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
  max-width: 416px;
  background: var(--xp-surface);
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-panel);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04), 0 16px 40px -12px rgba(15, 23, 42, 0.09);
  padding: 20px 22px;
}

.xp-demo-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--xp-border);
}

.xp-demo-label-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.xp-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--xp-text-3);
  opacity: 0.45;
  transition: background var(--xp-transition), opacity var(--xp-transition);
}

.xp-status-dot.active {
  background: var(--xp-teal);
  opacity: 1;
}

.xp-demo-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--xp-text-3);
  letter-spacing: 0.02em;
}

.xp-demo-title {
  margin: 4px 0 0;
  font-size: 17px;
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
}

.xp-mode-btn {
  border: none;
  background: transparent;
  color: var(--xp-text-2);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
  transition: background var(--xp-transition), color var(--xp-transition), box-shadow var(--xp-transition);
}

.xp-mode-btn.active {
  background: var(--xp-surface);
  color: var(--xp-brand);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.xp-timer-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0 18px;
}

.xp-ring-wrap {
  position: relative;
  width: 132px;
  height: 132px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.xp-ring-svg {
  width: 100%;
  height: 100%;
}

.xp-ring-progress {
  transition: stroke-dashoffset 280ms linear;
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
  font-size: 27px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  color: var(--xp-text-1);
  line-height: 1.1;
}

.xp-time-status {
  margin-top: 4px;
  font-size: 11.5px;
  color: var(--xp-text-3);
}

.xp-timer-controls {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

.xp-ctrl-btn {
  min-width: 82px;
  min-height: 38px;
  padding: 0 16px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color var(--xp-transition), background var(--xp-transition);
}

.xp-ctrl-btn:hover {
  border-color: var(--xp-text-3);
  background: var(--xp-bg);
}

.xp-ctrl-btn.primary {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: #ffffff;
}

.xp-ctrl-btn.primary:hover {
  background: var(--xp-brand-dark);
}

.xp-demo-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 13px;
  border-top: 1px solid var(--xp-border);
  font-size: 12px;
  color: var(--xp-text-3);
}

.xp-demo-foot a {
  color: var(--xp-brand);
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.xp-demo-foot a:hover {
  text-decoration: underline;
}

@media (max-width: 960px) {
  .xp-hero-inner {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 36px 20px 40px;
  }

  .xp-hero-right {
    justify-content: flex-start;
  }

  .xp-demo-card {
    max-width: 100%;
  }
}

@media (max-width: 480px) {
  .xp-hero-inner {
    padding: 26px 18px 32px;
    gap: 22px;
  }

  .xp-hero-eyebrow {
    margin-bottom: 12px;
  }

  .xp-hero-title {
    margin-bottom: 12px;
    font-size: 30px;
  }

  .xp-hero-subtitle {
    margin-bottom: 20px;
    font-size: 15px;
    line-height: 1.65;
  }

  .xp-demo-card {
    padding: 16px 16px 14px;
  }

  .xp-timer-body {
    padding: 14px 0 12px;
  }

  .xp-ring-wrap {
    width: 112px;
    height: 112px;
  }

  .xp-time-digits {
    font-size: 23px;
  }

  .xp-demo-foot {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>
