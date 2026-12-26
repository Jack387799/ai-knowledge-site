<script setup lang="ts">
import { LEARNING_PATHS } from '../lib/learningPaths'
import { readLocalProgress, useSession, type ProgressRecord } from '../lib/api'
import { computed, onMounted, ref } from 'vue'
import { toolsData } from '../../../data/tools'
import { promptsData } from '../../../data/prompts'

const { user, cloudProgress } = useSession()
const localProgress = ref<Record<string, ProgressRecord>>({})
onMounted(() => { localProgress.value = readLocalProgress() })
const selected = ref(0)
const path = computed(() => LEARNING_PATHS[selected.value])
const progress = computed(() => user.value ? cloudProgress.value : localProgress.value)
const next = computed(() => path.value.items.find(item => progress.value[item.id]?.status !== 'completed'))
const planUrl = computed(() => next.value
  ? '/edu/study-planner?course=' + encodeURIComponent(path.value.title) + '&task=' + encodeURIComponent(next.value.title)
  : '/edu/study-planner')

const featuredTools = computed(() => toolsData.slice(0, 4))
const featuredPrompts = computed(() => promptsData.slice(0, 4))

const totalTools = computed(() => toolsData.length)
const totalToolCategories = computed(() => new Set(toolsData.map((t) => t.category)).size)
const totalPrompts = computed(() => promptsData.length)
const totalPromptCategories = computed(() => new Set(promptsData.map((p) => p.category)).size)
</script>

<template>
  <div class="xp-home-root">
    <section class="xp-band">
      <div class="xp-container">
        <div class="xp-sec-head">
          <h2 class="xp-sec-title">选一条路线，按自己的进度学</h2>
          <a href="/account/?tab=learning" class="xp-sec-link">个人学习中心 →</a>
        </div>
        <div class="paths">
          <div class="choices" role="group" aria-label="学习路线">
            <button v-for="(route, index) in LEARNING_PATHS" :key="route.key"
              :aria-pressed="selected === index" @click="selected = index">{{ route.title }}</button>
          </div>
          <div>
            <p>{{ path.goal }}</p>
            <ol>
              <li v-for="item in path.items" :key="item.id">
                <a :href="item.url">{{ item.title }}
                  <span>{{ progress[item.id]?.status === 'completed' ? '✓ 已完成' : progress[item.id]?.status === 'review' ? '待复习' : next === item ? '接着学 →' : '→' }}</span>
                </a>
              </li>
            </ol>
            <a class="xp-sec-link" :href="planUrl">{{ next ? '用下一篇创建学习计划' : '查看学习计划' }} →</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. 精选 AI 工具（复用官方本地 Logo 并直达详情）与精选提示词 -->
    <section class="xp-band xp-band-alt">
      <div class="xp-container">
        <div class="xp-dual-grid">
          <div class="xp-dual-col">
            <div class="xp-sec-head compact">
              <div>
                <h2 class="xp-sec-title sm">精选 AI 工具</h2>
                <p class="xp-sec-sub">已收录 {{ totalTools }} 款（覆盖 {{ totalToolCategories }} 大分类）</p>
              </div>
              <a href="/tools/" class="xp-sec-link">全部工具 →</a>
            </div>
            <div class="xp-dir-list">
              <a
                v-for="t in featuredTools"
                :key="t.name"
                :href="`/tools/?tool=${encodeURIComponent(t.name)}`"
                class="xp-dir-row"
              >
                <span class="xp-dir-logo-wrap" aria-hidden="true">
                  <img
                    :src="`/images/tools/${t.logo}`"
                    :alt="t.name"
                    class="xp-dir-logo"
                    :class="{ padded: t.logoPadded }"
                    loading="lazy"
                  />
                </span>
                <div class="xp-dir-content">
                  <div class="xp-mini-top">
                    <strong>{{ t.name }}</strong>
                    <span class="xp-badge" :class="t.price === '免费' ? 'free' : t.price === '付费' ? 'paid' : 'freemium'">{{ t.price }}</span>
                  </div>
                  <p>{{ t.desc }}</p>
                </div>
              </a>
            </div>
          </div>

          <div class="xp-dual-col">
            <div class="xp-sec-head compact">
              <div>
                <h2 class="xp-sec-title sm">精选提示词</h2>
                <p class="xp-sec-sub">已收录 {{ totalPrompts }} 条（覆盖 {{ totalPromptCategories }} 大分类，支持参数填空）</p>
              </div>
              <a href="/prompts/square" class="xp-sec-link">提示词广场 →</a>
            </div>
            <div class="xp-prompt-stack">
              <a
                v-for="p in featuredPrompts"
                :key="p.id"
                :href="`/prompts/square?prompt=${encodeURIComponent(p.id)}`"
                class="xp-prompt-strip"
              >
                <div class="xp-mini-top">
                  <strong>{{ p.title }}</strong>
                  <span class="xp-badge neutral">{{ p.category }}</span>
                </div>
                <p>{{ p.desc }}</p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. 精选实战案例 -->
    <section class="xp-band">
      <div class="xp-container">
        <div class="xp-sec-head">
          <div>
            <span class="xp-sec-kicker">FEATURED PROJECTS</span>
            <h2 class="xp-sec-title">精选实战案例</h2>
            <p class="xp-sec-sub">从真实可跑通的案例入手，看懂每个作品是怎么一步步做出来的。</p>
          </div>
          <a href="/kb/topics/projects" class="xp-sec-link">更多项目方案 →</a>
        </div>

        <div class="xp-case-list">
          <a href="/edu/math-lab" class="xp-case-row">
            <div class="xp-case-row-main">
              <strong>交互式数学实验室（二次函数、导数切线与概率实验）</strong>
              <span>Vue + 原生 SVG 动态绘制与数学边界校验 · 站内已上线可直接拖动体验</span>
            </div>
            <span class="xp-badge freemium">站内可体验</span>
          </a>
          <a href="/kb/02-quick-start" class="xp-case-row">
            <div class="xp-case-row-main">
              <strong>用 AI 制作专注番茄钟</strong>
              <span>单文件 HTML 本地运行 · 工具：任意对话 AI / TRAE</span>
            </div>
            <span class="xp-badge free">零基础</span>
          </a>
          <a href="/kb/project-kb-resume" class="xp-case-row">
            <div class="xp-case-row-main">
              <strong>利用 AI 搭建个人知识库（XP Studio AI 同款）</strong>
              <span>VitePress + Markdown + 本地搜索 · 已正式上线</span>
            </div>
            <span class="xp-badge freemium">站内同款</span>
          </a>
          <a href="/kb/deploy-github-cloudflare" class="xp-case-row">
            <div class="xp-case-row-main">
              <strong>将自己的网页部署到公网</strong>
              <span>GitHub 托管 + Cloudflare 部署与域名解析</span>
            </div>
            <span class="xp-badge neutral">部署实战</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 4. 简洁专业页脚 -->
    <footer class="xp-footer">
      <div class="xp-container">
        <div class="xp-footer-grid">
          <div class="xp-footer-brand">
            <strong>XP Studio AI 知识库</strong>
            <p>面向普通用户、大学生与教师的中文 AI 学习与实践平台。</p>
          </div>
          <div class="xp-footer-col">
            <h4>学习路径</h4>
            <a href="/kb/">AI 知识库</a>
            <a href="/kb/roadmap">六条学习路线</a>
            <a href="/kb/topics/coding">AI 编程实战</a>
            <a href="/kb/topics/deployment">建站与部署</a>
          </div>
          <div class="xp-footer-col">
            <h4>工具与实验室</h4>
            <a href="/tools/">AI 工具导航</a>
            <a href="/prompts/square">提示词广场</a>
            <a href="/edu/">AI + 教育专区</a>
            <a href="/edu/math-lab">数学互动实验室</a>
          </div>
          <div class="xp-footer-col">
            <h4>关于与支持</h4>
            <a href="/agent/">MCP &amp; Agent</a>
            <a href="/resources/">学习资源总览</a>
            <a href="/resources/about">关于与纠错</a>
          </div>
        </div>
        <div class="xp-footer-note">
          © 2026 XP Studio AI 知识库 · 本站工具价格与访问条件均参考各自官方公开资料整理；内容遵循各开源项目协议与规范引用，欢迎通过「关于」页反馈纠错。
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.xp-home-root {
  width: 100%;
}

.xp-container {
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 0 24px;
}

.xp-band {
  padding: 52px 0;
  background: var(--xp-surface);
}

.xp-band-alt {
  background: var(--xp-bg);
  border-top: 1px solid var(--xp-border);
  border-bottom: 1px solid var(--xp-border);
}

.xp-sec-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}

.xp-sec-head.compact {
  margin-bottom: 16px;
}

.xp-sec-kicker {
  display: block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--xp-brand);
  margin-bottom: 6px;
}

.xp-sec-title {
  font-family: var(--xp-font-serif);
  margin: 0;
  font-size: clamp(22px, 2.5vw, 28px);
  font-weight: 750;
  letter-spacing: -0.02em;
  color: var(--xp-text-1);
}

.xp-sec-title.sm {
  font-size: 21px;
}

.xp-sec-sub {
  margin: 6px 0 0;
  font-size: 14.5px;
  color: var(--xp-text-2);
  text-wrap: pretty;
}

.xp-sec-link {
  font-size: 14px;
  font-weight: 600;
  color: var(--xp-teal);
  text-decoration: none;
  white-space: nowrap;
}

.xp-sec-link:hover {
  text-decoration: underline;
}

.paths { display:grid; grid-template-columns: minmax(240px, 1fr) 2fr; gap:6%; }
.choices { display:grid; gap:4px; align-content:start; }
.choices button { text-align:left; min-height:46px; font-size:15px; border-radius:9px; padding:6px 12px; }
.choices button[aria-pressed=true], .choices button:hover { background:var(--xp-brand-soft); color:var(--xp-brand); font-weight:600; }
.paths p { color:var(--xp-text-2); }
.paths ol { list-style:none; padding:0; margin:10px 0; }
.paths li a { min-height:44px; display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:15px; border-bottom:1px solid var(--xp-border); }
.paths li a:hover, .paths li span { color:var(--xp-brand); }
.paths li span { white-space:nowrap; font-size:13px; }
.paths .xp-sec-link { display:inline-flex; align-items:center; min-height:42px; }
@media(max-width:760px) {
  .paths { grid-template-columns:1fr; gap:16px; }
  .choices { grid-template-columns:repeat(2,1fr); }
  .choices button { font-size:13px; padding:4px; }
}

.xp-dual-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32px;
}

.xp-dir-list,
.xp-prompt-stack {
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-card);
  background: var(--xp-surface);
  overflow: hidden;
}

.xp-dir-row,
.xp-prompt-strip {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--xp-border);
  text-decoration: none;
  transition: background var(--xp-transition);
}

.xp-prompt-strip {
  display: block;
}

.xp-dir-row:last-child,
.xp-prompt-strip:last-child {
  border-bottom: none;
}

.xp-dir-row:hover,
.xp-prompt-strip:hover {
  background: var(--xp-bg);
}

.xp-dir-logo-wrap {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--xp-bg);
  border: 1px solid var(--xp-border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
}

.xp-dir-logo {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.xp-dir-logo.padded {
  transform: scale(1.18);
}

.xp-dir-content {
  flex: 1;
  min-width: 0;
}

.xp-mini-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.xp-mini-top strong {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-dir-row p,
.xp-prompt-strip p {
  margin: 5px 0 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--xp-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.xp-case-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--xp-border);
}

.xp-case-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 18px 10px;
  border-bottom: 1px solid var(--xp-border);
  text-decoration: none;
  transition: background var(--xp-transition), padding-left var(--xp-transition);
}

.xp-case-row:hover {
  background: var(--xp-bg);
  padding-left: 16px;
}

.xp-case-row-main strong {
  display: block;
  font-size: 15.5px;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-case-row-main span {
  display: block;
  margin-top: 4px;
  font-size: 13px;
  color: var(--xp-text-3);
}

.xp-footer {
  border-top: 1px solid var(--xp-border);
  background: var(--xp-bg);
  padding: 46px 0 36px;
}

.xp-footer-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr 1fr 1fr;
  gap: 28px;
}

.xp-footer-brand strong {
  font-size: 16px;
  color: var(--xp-text-1);
}

.xp-footer-brand p {
  margin: 8px 0 0;
  font-size: 13.5px;
  line-height: 1.65;
  color: var(--xp-text-3);
  max-width: 280px;
}

.xp-footer-col {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.xp-footer-col h4 {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-footer-col a {
  font-size: 13.5px;
  color: var(--xp-text-2);
  text-decoration: none;
}

.xp-footer-col a:hover {
  color: var(--xp-brand);
}

.xp-footer-note {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid var(--xp-border);
  font-size: 12.5px;
  color: var(--xp-text-3);
  line-height: 1.65;
}

@media (max-width: 900px) {
  .xp-dual-grid {
    grid-template-columns: 1fr;
  }

  .xp-footer-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .xp-container {
    padding: 0 18px;
  }

  .xp-band {
    padding: 40px 0;
  }

  .xp-footer-grid {
    grid-template-columns: 1fr;
    gap: 22px;
  }
}
</style>
