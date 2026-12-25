<script setup lang="ts">
import { computed } from 'vue'
import { toolsData } from '../../../data/tools'
import { promptsData } from '../../../data/prompts'

const featuredTools = computed(() => toolsData.slice(0, 4))
const featuredPrompts = computed(() => promptsData.slice(0, 4))

const totalTools = computed(() => toolsData.length)
const totalToolCategories = computed(() => new Set(toolsData.map((t) => t.category)).size)
const totalPrompts = computed(() => promptsData.length)
const totalPromptCategories = computed(() => new Set(promptsData.map((p) => p.category)).size)
</script>

<template>
  <div class="xp-home-root">
    <!-- 1. 三类人群直达路径 -->
    <section class="xp-band">
      <div class="xp-container">
        <div class="xp-sec-head">
          <div>
            <span class="xp-sec-kicker">LEARNING PATHS</span>
            <h2 class="xp-sec-title">按你的当前目标，直接进入对应专区</h2>
            <p class="xp-sec-sub">零基础科普、AI 编程实战与教育应用三条路线清晰分流。</p>
          </div>
          <a href="/kb/roadmap" class="xp-sec-link">查看完整学习路线 →</a>
        </div>

        <div class="xp-tracks-grid">
          <div class="xp-track-col">
            <div class="xp-track-bar"></div>
            <div class="xp-track-head">
              <span class="xp-track-num">01</span>
              <span class="xp-track-tag">普通人 · 零基础</span>
            </div>
            <h3>看懂 AI 与日常提效</h3>
            <p>不讲晦涩代码，先搞懂大模型能做什么、何时会出现幻觉编造，再学会正确提问。</p>
            <ol class="xp-track-steps">
              <li><a href="/kb/01-basics"><span>1. 认识 AI 与边界</span><em>→</em></a></li>
              <li><a href="/kb/models-guide"><span>2. 选择合适模型</span><em>→</em></a></li>
              <li><a href="/prompts/"><span>3. 学会高效提问</span><em>→</em></a></li>
              <li><a href="/kb/"><span>4. 进入 AI 知识库</span><em>→</em></a></li>
            </ol>
          </div>

          <div class="xp-track-col">
            <div class="xp-track-bar cobalt"></div>
            <div class="xp-track-head">
              <span class="xp-track-num">02</span>
              <span class="xp-track-tag cobalt">AI 编程实战</span>
            </div>
            <h3>用自然语言做网页并上线</h3>
            <p>非计算机专业也能学会，从需求描述、本地运行到 GitHub 与 Cloudflare 部署。</p>
            <ol class="xp-track-steps">
              <li><a href="/kb/coding-vibe-core"><span>1. 明确需求与对话</span><em>→</em></a></li>
              <li><a href="/kb/02-quick-start"><span>2. 生成可运行网页</span><em>→</em></a></li>
              <li><a href="/kb/coding-projects-faq"><span>3. 本地调试与修改</span><em>→</em></a></li>
              <li><a href="/kb/coding-deploy"><span>4. 部署发布上线</span><em>→</em></a></li>
            </ol>
          </div>

          <div class="xp-track-col">
            <div class="xp-track-bar"></div>
            <div class="xp-track-head">
              <span class="xp-track-num">03</span>
              <span class="xp-track-tag">大学生与教师</span>
            </div>
            <h3>高数辅导、备课与实验</h3>
            <p>双层概念讲解、错题卡点诊断、教学设计与分层作业，兼顾严谨推导与学术规范。</p>
            <ol class="xp-track-steps">
              <li><a href="/kb/ai-search-reading"><span>1. 检索与整理资料</span><em>→</em></a></li>
              <li><a href="/edu/student-math-english"><span>2. 大学生高数与错题</span><em>→</em></a></li>
              <li><a href="/edu/teacher-design"><span>3. 教师教学设计</span><em>→</em></a></li>
              <li><a href="/edu/math-lab"><span>4. 打开数学实验室</span><em>→</em></a></li>
            </ol>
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
                <p class="xp-sec-sub">已收录 {{ totalTools }} 款（覆盖 {{ totalToolCategories }} 大分类，配齐本地官方 Logo）</p>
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
          <a href="/kb/project-kb-resume" class="xp-sec-link">更多项目方案 →</a>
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
            <a href="/kb/roadmap">零基础路线</a>
            <a href="/kb/coding-intro">AI 编程实战</a>
            <a href="/kb/coding-deploy">建站与部署</a>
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

.xp-tracks-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;
}

.xp-track-col {
  display: flex;
  flex-direction: column;
}

.xp-track-bar {
  height: 3px;
  width: 44px;
  border-radius: 999px;
  background: var(--xp-brand);
  margin-bottom: 14px;
}

.xp-track-bar.cobalt {
  background: var(--xp-teal);
}

.xp-track-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.xp-track-num {
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--xp-text-3);
}

.xp-track-tag {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--xp-brand);
  background: var(--xp-brand-soft);
  padding: 2px 9px;
  border-radius: 999px;
}

.xp-track-tag.cobalt {
  color: var(--xp-teal);
  background: var(--xp-teal-soft);
}

.xp-track-col h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-track-col p {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.65;
  color: var(--xp-text-2);
  text-wrap: pretty;
}

.xp-track-steps {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--xp-border);
}

.xp-track-steps li {
  border-bottom: 1px solid var(--xp-border);
}

.xp-track-steps a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 4px;
  font-size: 14px;
  font-weight: 500;
  color: var(--xp-text-1);
  text-decoration: none;
  transition: color var(--xp-transition), padding-left var(--xp-transition);
}

.xp-track-steps a em {
  font-style: normal;
  color: var(--xp-text-3);
}

.xp-track-steps a:hover {
  color: var(--xp-brand);
  padding-left: 4px;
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

@media (max-width: 1024px) {
  .xp-tracks-grid {
    grid-template-columns: 1fr;
    gap: 26px;
  }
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
