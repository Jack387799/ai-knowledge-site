<script setup lang="ts">
import { computed } from 'vue'
import { toolsData } from '../../../data/tools'
import { promptsData } from '../../../data/prompts'

const featuredTools = computed(() => toolsData.slice(0, 5))
const featuredPrompts = computed(() => promptsData.slice(0, 4))

const totalTools = computed(() => toolsData.length)
const totalToolCategories = computed(() => new Set(toolsData.map((t) => t.category)).size)
const totalPrompts = computed(() => promptsData.length)
const totalPromptCategories = computed(() => new Set(promptsData.map((p) => p.category)).size)

const quickEntries = [
  { title: '找 AI 工具', desc: '按场景与免费额度筛选', link: '/tools/', icon: 'compass' },
  { title: '找提示词', desc: '复制参数化实用模板', link: '/prompts/square', icon: 'sparkles' },
  { title: '学习 AI 编程', desc: '零基础到建站部署', link: '/kb/coding-intro', icon: 'code' },
  { title: 'AI 辅助学习', desc: '高数、教材、错题与论文', link: '/edu/student-math-english', icon: 'book' },
  { title: '教师备课', desc: '教学设计、课件与分层作业', link: '/edu/teacher-design', icon: 'board' },
  { title: '数学实验室', desc: '函数、导数与概率互动', link: '/edu/math-lab', icon: 'chart' }
]
</script>

<template>
  <div class="xp-home-body">
    <!-- 1. 快速入口（轻量化横向条） -->
    <section class="xp-section xp-quick-section">
      <div class="xp-quick-grid">
        <a v-for="entry in quickEntries" :key="entry.title" :href="entry.link" class="xp-quick-item">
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
    </section>

    <!-- 2. 三条学习路线 -->
    <section class="xp-section">
      <div class="xp-sec-head">
        <div>
          <h2 class="xp-sec-title">不知道从哪里开始？</h2>
          <p class="xp-sec-sub">选择适合你的起点，完成一次真正的 AI 实践。</p>
        </div>
        <a href="/kb/roadmap" class="xp-sec-link">查看完整学习路线 →</a>
      </div>

      <div class="xp-paths-wrap">
        <div class="xp-path-row">
          <div class="xp-path-meta">
            <span class="xp-path-tag">路线一</span>
            <h3>零基础入门</h3>
            <p>适合完全没用过 AI 的普通用户，建立认知并跑通第一次任务。</p>
          </div>
          <div class="xp-path-steps">
            <a href="/kb/01-basics" class="xp-step-link">1. 认识 AI</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/kb/models-guide" class="xp-step-link">2. 选择工具</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/prompts/" class="xp-step-link">3. 学会提问</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/kb/04-ai-workflow" class="xp-step-link">4. 完成第一次任务</a>
          </div>
        </div>

        <div class="xp-path-row">
          <div class="xp-path-meta">
            <span class="xp-path-tag">路线二</span>
            <h3>AI 编程实战</h3>
            <p>非计算机专业也能学会，用自然语言完成网页与小工具上线。</p>
          </div>
          <div class="xp-path-steps">
            <a href="/kb/coding-vibe-core" class="xp-step-link">1. 提出需求</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/kb/02-quick-start" class="xp-step-link">2. 生成网页</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/kb/coding-projects-faq" class="xp-step-link">3. 调试修改</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/kb/coding-deploy" class="xp-step-link">4. 发布网站</a>
          </div>
        </div>

        <div class="xp-path-row">
          <div class="xp-path-meta">
            <span class="xp-path-tag teal">路线三</span>
            <h3>AI + 学习与教育</h3>
            <p>面向大学生复习与教师备课，兼顾原理理解与学术规范。</p>
          </div>
          <div class="xp-path-steps">
            <a href="/kb/ai-search-reading" class="xp-step-link">1. 整理资料</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/edu/student-math-english" class="xp-step-link">2. 理解知识</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/edu/teacher-eval-visual" class="xp-step-link">3. 生成练习</a>
            <span class="xp-step-arrow" aria-hidden="true">→</span>
            <a href="/edu/math-lab" class="xp-step-link">4. 制作互动课件</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. 精选实战案例 -->
    <section class="xp-section">
      <div class="xp-sec-head">
        <div>
          <h2 class="xp-sec-title">精选实战案例</h2>
          <p class="xp-sec-sub">从真实可跑通的案例入手，看懂每个作品是怎么一步步做出来的。</p>
        </div>
        <a href="/kb/project-kb-resume" class="xp-sec-link">更多项目方案 →</a>
      </div>

      <div class="xp-cases-layout">
        <div class="xp-case-featured">
          <div class="xp-case-preview" aria-hidden="true">
            <svg viewBox="0 0 320 150" class="xp-case-svg">
              <line x1="16" y1="75" x2="304" y2="75" stroke="var(--xp-border)" stroke-width="1.5" />
              <line x1="160" y1="12" x2="160" y2="138" stroke="var(--xp-border)" stroke-width="1.5" />
              <path d="M55,20 Q160,175 265,20" fill="none" stroke="var(--xp-brand)" stroke-width="2.5" />
              <circle cx="160" cy="97" r="4.5" fill="#dc2626" />
              <circle cx="101" cy="75" r="4" fill="var(--xp-teal)" />
              <circle cx="219" cy="75" r="4" fill="var(--xp-teal)" />
            </svg>
          </div>
          <div class="xp-case-body">
            <div class="xp-case-badges">
              <span class="xp-badge freemium">站内可体验</span>
              <span class="xp-badge neutral">难度：进阶</span>
            </div>
            <h3>用 AI 制作交互式数学教学工具</h3>
            <p>拖动滑块实时观察二次函数、导数切线与概率大数定律变化，适合课堂投屏与自主探究。</p>
            <div class="xp-case-meta">工具：TRAE / Cursor + Vue + SVG · 能力：公式可视化与边界校验</div>
            <div class="xp-case-links">
              <a href="/edu/math-lab" class="xp-btn-primary">立即体验实验室</a>
              <a href="/kb/project-edu-tools" class="xp-btn-secondary">查看制作教程</a>
            </div>
          </div>
        </div>

        <div class="xp-case-list">
          <a href="/kb/02-quick-start" class="xp-case-row">
            <div>
              <strong>用 AI 制作专注番茄钟</strong>
              <span>单文件 HTML 本地运行 · 工具：任意对话 AI / TRAE</span>
            </div>
            <span class="xp-badge free">零基础</span>
          </a>
          <a href="/kb/project-kb-resume" class="xp-case-row">
            <div>
              <strong>利用 AI 搭建个人知识库（XP Studio AI 同款）</strong>
              <span>VitePress + Markdown + 本地搜索 · 已正式上线</span>
            </div>
            <span class="xp-badge freemium">站内同款</span>
          </a>
          <a href="/edu/student-math-english" class="xp-case-row">
            <div>
              <strong>使用 AI 辅助大学课程与高数复习</strong>
              <span>双层概念讲解 + 错题卡点诊断 · 学术规范指引</span>
            </div>
            <span class="xp-badge neutral">学习方法</span>
          </a>
          <a href="/kb/deploy-github-cloudflare" class="xp-case-row">
            <div>
              <strong>将自己的网页部署到公网</strong>
              <span>GitHub 托管 + Cloudflare Pages + 自定义域名</span>
            </div>
            <span class="xp-badge neutral">部署实战</span>
          </a>
        </div>
      </div>
    </section>

    <!-- 4. 精选 AI 工具与提示词（动态读取数据源） -->
    <section class="xp-section">
      <div class="xp-dual-grid">
        <div class="xp-dual-col">
          <div class="xp-sec-head compact">
            <div>
              <h2 class="xp-sec-title sm">精选 AI 工具</h2>
              <p class="xp-sec-sub">已收录 {{ totalTools }} 款（覆盖 {{ totalToolCategories }} 大分类）</p>
            </div>
            <a href="/tools/" class="xp-sec-link">全部工具 →</a>
          </div>
          <div class="xp-mini-list">
            <a v-for="t in featuredTools" :key="t.name" href="/tools/" class="xp-mini-item">
              <div class="xp-mini-top">
                <strong>{{ t.name }}</strong>
                <span class="xp-badge" :class="t.price === '免费' ? 'free' : t.price === '付费' ? 'paid' : 'freemium'">{{ t.price }}</span>
              </div>
              <p>{{ t.desc }}</p>
            </a>
          </div>
        </div>

        <div class="xp-dual-col">
          <div class="xp-sec-head compact">
            <div>
              <h2 class="xp-sec-title sm">精选提示词</h2>
              <p class="xp-sec-sub">已收录 {{ totalPrompts }} 条（覆盖 {{ totalPromptCategories }} 大分类）</p>
            </div>
            <a href="/prompts/square" class="xp-sec-link">提示词广场 →</a>
          </div>
          <div class="xp-mini-list">
            <a v-for="p in featuredPrompts" :key="p.id" href="/prompts/square" class="xp-mini-item">
              <div class="xp-mini-top">
                <strong>{{ p.title }}</strong>
                <span class="xp-badge neutral">{{ p.category }}</span>
              </div>
              <p>{{ p.desc }}</p>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. AI + 教育特色专区 -->
    <section class="xp-section">
      <div class="xp-edu-banner">
        <div class="xp-edu-left">
          <span class="xp-edu-eyebrow">特色板块 · AI + 教育</span>
          <h2>为大学生学习与教师备课设计</h2>
          <p>
            不仅教你怎么用工具，更重视严谨的数学定义、学术诚信边界与课堂可落地的互动演示。
          </p>
          <ul class="xp-edu-list">
            <li>大学生：高数双层讲解、错题诊断、文献精读与思维导图</li>
            <li>教师与师范生：教学设计、课堂提问链、分层作业与课件大纲</li>
            <li>交互实验室：二次函数、导数切线与概率模拟在线操作</li>
          </ul>
          <div class="xp-hero-actions">
            <a href="/edu/" class="xp-btn-primary">进入 AI + 教育专区</a>
            <a href="/edu/math-lab" class="xp-btn-secondary">打开数学实验室</a>
          </div>
        </div>
        <div class="xp-edu-right" aria-hidden="true">
          <svg viewBox="0 0 360 240" class="xp-edu-svg">
            <rect width="360" height="240" rx="14" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <line x1="24" y1="130" x2="336" y2="130" stroke="var(--xp-border)" stroke-width="1.5" />
            <line x1="180" y1="20" x2="180" y2="220" stroke="var(--xp-border)" stroke-width="1.5" />
            <path d="M40,200 C110,40 250,210 320,45" fill="none" stroke="var(--xp-brand)" stroke-width="2.5" />
            <line x1="120" y1="168" x2="256" y2="76" stroke="#ea580c" stroke-width="2" />
            <circle cx="188" cy="122" r="5" fill="#dc2626" />
            <text x="36" y="38" font-size="11" fill="var(--xp-text-3)">f'(x₀) 切线斜率动态演示</text>
          </svg>
        </div>
      </div>
    </section>

    <!-- 6. 简洁页脚 -->
    <footer class="xp-footer">
      <div class="xp-footer-inner">
        <div class="xp-footer-brand">
          <strong>XP Studio AI 知识库</strong>
          <p>面向普通用户、大学生与教师的中文 AI 学习与实践平台。</p>
        </div>
        <div class="xp-footer-links">
          <a href="/kb/">知识库</a>
          <a href="/tools/">工具导航</a>
          <a href="/prompts/square">提示词广场</a>
          <a href="/edu/math-lab">教育实验室</a>
          <a href="/resources/about">关于与纠错</a>
        </div>
      </div>
      <div class="xp-footer-note">
        本站工具价格与访问条件均参考各自官方公开资料整理；内容遵循各开源项目协议与规范引用，欢迎通过「关于」页反馈纠错。
      </div>
    </footer>
  </div>
</template>

<style scoped>
.xp-home-body {
  max-width: var(--xp-max-w);
  margin: 0 auto;
  padding: 28px 24px 48px;
}

.xp-section {
  margin-top: 52px;
}

.xp-quick-section {
  margin-top: 0;
}

.xp-quick-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
  gap: 12px;
}

.xp-quick-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  text-decoration: none;
  transition: border-color var(--xp-transition), transform var(--xp-transition);
}

.xp-quick-item:hover {
  border-color: var(--xp-brand);
  transform: translateY(-2px);
}

.xp-quick-icon {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.xp-quick-icon svg {
  width: 18px;
  height: 18px;
}

.xp-quick-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.xp-quick-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-quick-desc {
  font-size: 12px;
  color: var(--xp-text-3);
  margin-top: 2px;
}

.xp-sec-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.xp-sec-head.compact {
  margin-bottom: 14px;
}

.xp-sec-title {
  margin: 0;
  font-size: clamp(21px, 2.2vw, 26px);
  font-weight: 700;
  color: var(--xp-text-1);
  letter-spacing: -0.015em;
}

.xp-sec-title.sm {
  font-size: 20px;
}

.xp-sec-sub {
  margin: 4px 0 0;
  font-size: 14.5px;
  color: var(--xp-text-2);
}

.xp-sec-link {
  font-size: 14px;
  font-weight: 600;
  color: var(--xp-brand);
  text-decoration: none;
}

.xp-sec-link:hover {
  text-decoration: underline;
}

/* Learning Paths */
.xp-paths-wrap {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.xp-path-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 22px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-path-meta {
  flex: 1 1 260px;
}

.xp-path-tag {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 6px;
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
  margin-bottom: 6px;
}

.xp-path-tag.teal {
  background: var(--xp-teal-soft);
  color: var(--xp-teal);
}

.xp-path-meta h3 {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-path-meta p {
  margin: 0;
  font-size: 13.5px;
  color: var(--xp-text-2);
}

.xp-path-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.xp-step-link {
  padding: 7px 12px;
  border-radius: 8px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--xp-text-1);
  text-decoration: none;
  transition: all var(--xp-transition);
}

.xp-step-link:hover {
  border-color: var(--xp-brand);
  color: var(--xp-brand);
}

.xp-step-arrow {
  color: var(--xp-text-3);
  font-size: 13px;
}

/* Featured Cases */
.xp-cases-layout {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 18px;
}

.xp-case-featured {
  border-radius: var(--xp-radius-panel);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.xp-case-preview {
  background: var(--xp-bg);
  border-bottom: 1px solid var(--xp-border);
  padding: 16px;
}

.xp-case-svg {
  width: 100%;
  height: auto;
  display: block;
}

.xp-case-body {
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.xp-case-badges {
  display: flex;
  gap: 8px;
}

.xp-case-body h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-case-body p {
  margin: 0;
  font-size: 14.5px;
  line-height: 1.65;
  color: var(--xp-text-2);
}

.xp-case-meta {
  font-size: 12.5px;
  color: var(--xp-text-3);
}

.xp-case-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}

.xp-case-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.xp-case-row {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  text-decoration: none;
  transition: border-color var(--xp-transition), transform var(--xp-transition);
}

.xp-case-row:hover {
  border-color: var(--xp-brand);
  transform: translateY(-1px);
}

.xp-case-row strong {
  display: block;
  font-size: 15px;
  color: var(--xp-text-1);
  margin-bottom: 3px;
}

.xp-case-row span {
  font-size: 12.5px;
  color: var(--xp-text-3);
}

/* Dual Tools & Prompts */
.xp-dual-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.xp-dual-col {
  padding: 20px;
  border-radius: var(--xp-radius-panel);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-mini-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.xp-mini-item {
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
  text-decoration: none;
  transition: border-color var(--xp-transition);
}

.xp-mini-item:hover {
  border-color: var(--xp-brand);
}

.xp-mini-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}

.xp-mini-top strong {
  font-size: 14.5px;
  color: var(--xp-text-1);
}

.xp-mini-item p {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--xp-text-2);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Edu Banner */
.xp-edu-banner {
  border-radius: var(--xp-radius-panel);
  border: 1px solid var(--xp-border);
  background: var(--xp-teal-soft);
  padding: 28px;
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 28px;
  align-items: center;
}

.xp-edu-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  color: var(--xp-teal);
  margin-bottom: 8px;
}

.xp-edu-left h2 {
  margin: 0 0 10px;
  font-size: clamp(22px, 2.4vw, 28px);
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-edu-left p {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.7;
  color: var(--xp-text-2);
}

.xp-edu-list {
  margin: 0 0 22px;
  padding-left: 18px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--xp-text-2);
}

.xp-edu-svg {
  width: 100%;
  height: auto;
  display: block;
}

.xp-btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 18px;
  border-radius: var(--xp-radius-btn);
  background: var(--xp-brand);
  color: #ffffff !important;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none !important;
}

.dark .xp-btn-primary {
  color: #0b1120 !important;
}

.xp-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 18px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1) !important;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none !important;
}

/* Footer */
.xp-footer {
  margin-top: 64px;
  padding-top: 28px;
  border-top: 1px solid var(--xp-border);
}

.xp-footer-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.xp-footer-brand strong {
  font-size: 15px;
  color: var(--xp-text-1);
}

.xp-footer-brand p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--xp-text-3);
}

.xp-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.xp-footer-links a {
  font-size: 13.5px;
  color: var(--xp-text-2);
  text-decoration: none;
}

.xp-footer-links a:hover {
  color: var(--xp-brand);
}

.xp-footer-note {
  margin-top: 18px;
  font-size: 12px;
  line-height: 1.6;
  color: var(--xp-text-3);
}

@media (max-width: 900px) {
  .xp-cases-layout,
  .xp-edu-banner {
    grid-template-columns: 1fr;
  }
  .xp-home-body {
    padding: 20px 16px 36px;
  }
}
</style>
