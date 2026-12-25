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

const quickEntries = [
  { title: '找 AI 工具', desc: '按场景与额度筛选', link: '/tools/', icon: 'compass' },
  { title: '找提示词', desc: '参数化模板即复制', link: '/prompts/square', icon: 'sparkles' },
  { title: '学 AI 编程', desc: '零基础到建站上线', link: '/kb/coding-intro', icon: 'code' },
  { title: 'AI 辅助学习', desc: '高数、教材与论文', link: '/edu/student-math-english', icon: 'book' },
  { title: '教师备课', desc: '教学设计与分层题', link: '/edu/teacher-design', icon: 'board' },
  { title: '数学实验室', desc: '函数导数动态演示', link: '/edu/math-lab', icon: 'chart' }
]
</script>

<template>
  <div class="xp-home-root">
    <!-- 1. 快速入口（Stripe 风格统一细线分隔横条，避免 6 张独立卡片） -->
    <section class="xp-quick-band">
      <div class="xp-container">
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
    </section>

    <!-- 2. 三条学习路线（浅灰底色带 + 三栏编号时间线，消除盒中盒） -->
    <section class="xp-band xp-band-alt">
      <div class="xp-container">
        <div class="xp-sec-head">
          <div>
            <span class="xp-sec-kicker">LEARNING PATHS</span>
            <h2 class="xp-sec-title">不知道从哪里开始？</h2>
            <p class="xp-sec-sub">选择适合你的起点，沿着清晰步骤完成第一次真正的 AI 实践。</p>
          </div>
          <a href="/kb/roadmap" class="xp-sec-link">查看完整学习路线 →</a>
        </div>

        <div class="xp-tracks-grid">
          <div class="xp-track-col">
            <div class="xp-track-bar"></div>
            <div class="xp-track-head">
              <span class="xp-track-num">01</span>
              <span class="xp-track-tag">路线一</span>
            </div>
            <h3>零基础入门</h3>
            <p>适合完全没用过 AI 的普通用户，建立认知并跑通第一次任务。</p>
            <ol class="xp-track-steps">
              <li><a href="/kb/01-basics"><span>1. 认识 AI</span><em>→</em></a></li>
              <li><a href="/kb/models-guide"><span>2. 选择合适工具</span><em>→</em></a></li>
              <li><a href="/prompts/"><span>3. 学会高效提问</span><em>→</em></a></li>
              <li><a href="/kb/04-ai-workflow"><span>4. 完成第一次任务</span><em>→</em></a></li>
            </ol>
          </div>

          <div class="xp-track-col">
            <div class="xp-track-bar"></div>
            <div class="xp-track-head">
              <span class="xp-track-num">02</span>
              <span class="xp-track-tag">路线二</span>
            </div>
            <h3>AI 编程实战</h3>
            <p>非计算机专业也能学会，用自然语言完成网页与小工具上线。</p>
            <ol class="xp-track-steps">
              <li><a href="/kb/coding-vibe-core"><span>1. 明确需求与对话</span><em>→</em></a></li>
              <li><a href="/kb/02-quick-start"><span>2. 生成可运行网页</span><em>→</em></a></li>
              <li><a href="/kb/coding-projects-faq"><span>3. 本地调试与修改</span><em>→</em></a></li>
              <li><a href="/kb/coding-deploy"><span>4. 部署发布上线</span><em>→</em></a></li>
            </ol>
          </div>

          <div class="xp-track-col">
            <div class="xp-track-bar teal"></div>
            <div class="xp-track-head">
              <span class="xp-track-num">03</span>
              <span class="xp-track-tag teal">路线三</span>
            </div>
            <h3>AI + 学习与教育</h3>
            <p>面向大学生复习与教师备课，兼顾原理理解与学术规范。</p>
            <ol class="xp-track-steps">
              <li><a href="/kb/ai-search-reading"><span>1. 检索与整理资料</span><em>→</em></a></li>
              <li><a href="/edu/student-math-english"><span>2. 双层拆解知识</span><em>→</em></a></li>
              <li><a href="/edu/teacher-eval-visual"><span>3. 设计分层练习</span><em>→</em></a></li>
              <li><a href="/edu/math-lab"><span>4. 制作互动课件</span><em>→</em></a></li>
            </ol>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. 精选实战案例（非对称展示舞台 + 细线列表） -->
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

        <div class="xp-cases-layout">
          <div class="xp-case-featured">
            <div class="xp-case-preview" aria-hidden="true">
              <div class="xp-preview-chips">
                <span class="xp-preview-chip">y = x² - 1</span>
                <span class="xp-preview-chip teal">Δ &gt; 0 · 两实根</span>
              </div>
              <svg viewBox="0 0 360 176" class="xp-case-svg">
                <defs>
                  <pattern id="xp-case-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--xp-border)" stroke-width="0.7" opacity="0.6" />
                  </pattern>
                </defs>
                <rect width="360" height="176" fill="url(#xp-case-grid)" />
                <line x1="20" y1="108" x2="340" y2="108" stroke="var(--xp-text-3)" stroke-width="1.2" opacity="0.5" />
                <line x1="180" y1="14" x2="180" y2="164" stroke="var(--xp-text-3)" stroke-width="1.2" opacity="0.5" />
                <path d="M 68 22 Q 180 232 292 22" fill="none" stroke="var(--xp-brand)" stroke-width="2.6" stroke-linecap="round" />
                <line x1="110" y1="140" x2="290" y2="56" stroke="var(--xp-teal)" stroke-width="1.8" stroke-dasharray="4 3" />
                <circle cx="180" cy="127" r="4.5" fill="#dc2626" />
                <circle cx="131" cy="108" r="4" fill="var(--xp-teal)" />
                <circle cx="229" cy="108" r="4" fill="var(--xp-teal)" />
                <text x="188" y="142" font-size="10.5" fill="var(--xp-text-2)">顶点 (0, -1)</text>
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
            <a href="/edu/student-math-english" class="xp-case-row">
              <div class="xp-case-row-main">
                <strong>使用 AI 辅助大学课程与高数复习</strong>
                <span>双层概念讲解 + 错题卡点诊断 · 学术规范指引</span>
              </div>
              <span class="xp-badge neutral">学习方法</span>
            </a>
            <a href="/kb/deploy-github-cloudflare" class="xp-case-row">
              <div class="xp-case-row-main">
                <strong>将自己的网页部署到公网</strong>
                <span>GitHub 托管 + Cloudflare Pages + 自定义域名</span>
              </div>
              <span class="xp-badge neutral">部署实战</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. 精选 AI 工具与提示词（差异化双栏：左侧目录清单 + 右侧左侧色条卡片） -->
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
              <a v-for="t in featuredTools" :key="t.name" href="/tools/" class="xp-dir-row">
                <span class="xp-dir-monogram" aria-hidden="true">{{ t.name.slice(0, 1).toUpperCase() }}</span>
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
                <p class="xp-sec-sub">已收录 {{ totalPrompts }} 条（覆盖 {{ totalPromptCategories }} 大分类）</p>
              </div>
              <a href="/prompts/square" class="xp-sec-link">提示词广场 →</a>
            </div>
            <div class="xp-prompt-stack">
              <a v-for="p in featuredPrompts" :key="p.id" href="/prompts/square" class="xp-prompt-strip">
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

    <!-- 5. AI + 教育特色专区（深色聚光灯舞台，强化辨识度） -->
    <section class="xp-band">
      <div class="xp-container">
        <div class="xp-edu-spotlight">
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
              <a href="/edu/" class="xp-btn-spotlight">进入 AI + 教育专区</a>
              <a href="/edu/math-lab" class="xp-btn-spotlight-ghost">打开数学实验室</a>
            </div>
          </div>
          <div class="xp-edu-right" aria-hidden="true">
            <svg viewBox="0 0 360 248" class="xp-edu-svg">
              <defs>
                <pattern id="xp-edu-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(148, 163, 184, 0.14)" stroke-width="0.8" />
                </pattern>
              </defs>
              <rect width="360" height="248" rx="14" fill="#0b1220" stroke="rgba(148, 163, 184, 0.22)" />
              <rect width="360" height="248" rx="14" fill="url(#xp-edu-grid)" />
              <line x1="24" y1="138" x2="336" y2="138" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.2" />
              <line x1="180" y1="22" x2="180" y2="226" stroke="rgba(148, 163, 184, 0.35)" stroke-width="1.2" />
              <path d="M40,204 C112,42 248,214 320,46" fill="none" stroke="#60a5fa" stroke-width="2.6" stroke-linecap="round" />
              <line x1="112" y1="172" x2="262" y2="74" stroke="#2dd4bf" stroke-width="2" />
              <circle cx="188" cy="122" r="5" fill="#fb923c" />
              <text x="26" y="34" font-size="11.5" fill="#cbd5e1">f'(x₀) 导数与切线斜率动态演示</text>
              <text x="198" y="116" font-size="10.5" fill="#2dd4bf">P(x₀, f(x₀))</text>
            </svg>
          </div>
        </div>
      </div>
    </section>

    <!-- 6. 简洁专业页脚 -->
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
  padding: 64px 0;
  background: var(--xp-surface);
}

.xp-band-alt {
  background: var(--xp-bg);
  border-top: 1px solid var(--xp-border);
  border-bottom: 1px solid var(--xp-border);
}

/* 1. Quick Entry Rail */
.xp-quick-band {
  background: var(--xp-surface);
  border-bottom: 1px solid var(--xp-border);
}

.xp-quick-rail {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
}

.xp-quick-cell {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 18px 14px;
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

/* Section Headers */
.xp-sec-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 26px;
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
  margin: 0;
  font-size: clamp(22px, 2.5vw, 29px);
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
  color: var(--xp-brand);
  text-decoration: none;
  white-space: nowrap;
}

.xp-sec-link:hover {
  text-decoration: underline;
}

/* 2. Learning Paths (3-Column Numbered Editorial Tracks) */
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

.xp-track-bar.teal {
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

.xp-track-tag.teal {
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
  transition: transform var(--xp-transition), color var(--xp-transition);
}

.xp-track-steps a:hover {
  color: var(--xp-brand);
  padding-left: 4px;
}

.xp-track-steps a:hover em {
  color: var(--xp-brand);
  transform: translateX(2px);
}

/* 3. Featured Cases */
.xp-cases-layout {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 28px;
  align-items: stretch;
}

.xp-case-featured {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-panel);
  background: var(--xp-surface);
  overflow: hidden;
  box-shadow: var(--xp-shadow-sm);
}

.xp-case-preview {
  position: relative;
  background: var(--xp-bg);
  border-bottom: 1px solid var(--xp-border);
  padding: 14px 18px 10px;
}

.xp-preview-chips {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.xp-preview-chip {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--xp-surface);
  border: 1px solid var(--xp-border);
  color: var(--xp-brand);
}

.xp-preview-chip.teal {
  color: var(--xp-teal);
}

.xp-case-svg {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-case-body {
  padding: 22px 24px 24px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.xp-case-badges {
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.xp-case-body h3 {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 700;
  color: var(--xp-text-1);
}

.xp-case-body p {
  margin: 0 0 12px;
  font-size: 14.5px;
  line-height: 1.7;
  color: var(--xp-text-2);
  text-wrap: pretty;
}

.xp-case-meta {
  font-size: 13px;
  color: var(--xp-text-3);
  margin-bottom: 18px;
}

.xp-case-links {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.xp-btn-primary,
.xp-btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 40px;
  padding: 0 16px;
  border-radius: var(--xp-radius-btn);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: all var(--xp-transition);
}

.xp-btn-primary {
  background: var(--xp-brand);
  color: #ffffff;
}

.xp-btn-primary:hover {
  background: var(--xp-brand-dark);
}

.dark .xp-btn-primary {
  color: #09111f;
  font-weight: 700;
}

.xp-btn-secondary {
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
}

.xp-btn-secondary:hover {
  border-color: var(--xp-text-3);
  background: var(--xp-bg);
}

.xp-case-list {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-top: 1px solid var(--xp-border);
}

.xp-case-row {
  flex: 1;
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
  padding-left: 14px;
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

/* 4. Dual Tools & Prompts */
.xp-dual-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32px;
}

.xp-dir-list {
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-card);
  background: var(--xp-surface);
  overflow: hidden;
}

.xp-dir-row {
  display: flex;
  align-items: flex-start;
  gap: 13px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--xp-border);
  text-decoration: none;
  transition: background var(--xp-transition);
}

.xp-dir-row:last-child {
  border-bottom: none;
}

.xp-dir-row:hover {
  background: var(--xp-bg);
}

.xp-dir-monogram {
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--xp-brand-soft);
  border: 1px solid rgba(37, 99, 235, 0.16);
  color: var(--xp-brand);
  font-size: 14px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.xp-dir-content {
  flex: 1;
  min-width: 0;
}

.xp-prompt-stack {
  border: 1px solid var(--xp-border);
  border-radius: var(--xp-radius-card);
  background: var(--xp-surface);
  overflow: hidden;
}

.xp-prompt-strip {
  display: block;
  padding: 14px 16px;
  border-bottom: 1px solid var(--xp-border);
  text-decoration: none;
  transition: background var(--xp-transition);
}

.xp-prompt-strip:last-child {
  border-bottom: none;
}

.xp-prompt-strip:hover {
  background: var(--xp-bg);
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

/* 5. Education Spotlight (Dark Architectural Band) */
.xp-edu-spotlight {
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  gap: 32px;
  align-items: center;
  padding: 36px 38px;
  border-radius: var(--xp-radius-panel);
  background: linear-gradient(135deg, #0f172a 0%, #111c33 65%, #0f2930 100%);
  border: 1px solid rgba(148, 163, 184, 0.18);
  color: #f1f5f9;
}

.xp-edu-eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: #2dd4bf;
  background: rgba(45, 212, 191, 0.12);
  border: 1px solid rgba(45, 212, 191, 0.24);
  padding: 4px 11px;
  border-radius: 999px;
  margin-bottom: 12px;
}

.xp-edu-left h2 {
  margin: 0 0 12px;
  font-size: clamp(22px, 2.5vw, 30px);
  font-weight: 750;
  color: #ffffff;
  letter-spacing: -0.02em;
}

.xp-edu-left p {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.72;
  color: #cbd5e1;
  text-wrap: pretty;
}

.xp-edu-list {
  list-style: none;
  margin: 0 0 24px;
  padding-left: 0;
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.85;
}

.xp-edu-list li {
  position: relative;
  padding-left: 16px;
  margin-bottom: 4px;
}

.xp-edu-list li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 10px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #2dd4bf;
}

.xp-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.xp-btn-spotlight {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 18px;
  border-radius: var(--xp-radius-btn);
  background: #2dd4bf;
  color: #0b1120;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  transition: opacity var(--xp-transition), transform var(--xp-transition);
}

.xp-btn-spotlight:hover {
  opacity: 0.92;
  transform: translateY(-1px);
}

.xp-btn-spotlight-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 18px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid rgba(148, 163, 184, 0.32);
  color: #f1f5f9;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: border-color var(--xp-transition), background var(--xp-transition);
}

.xp-btn-spotlight-ghost:hover {
  border-color: #cbd5e1;
  background: rgba(255, 255, 255, 0.06);
}

.xp-edu-svg {
  width: 100%;
  height: auto;
  display: block;
}

/* 6. Multi-Column Footer */
.xp-footer {
  border-top: 1px solid var(--xp-border);
  background: var(--xp-bg);
  margin-top: 12px;
  padding: 48px 0 36px;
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
  transition: color var(--xp-transition);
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
  .xp-quick-rail {
    grid-template-columns: repeat(3, 1fr);
  }

  .xp-quick-cell {
    border-bottom: 1px solid var(--xp-border);
  }

  .xp-quick-cell:nth-child(3n) {
    border-right: none;
  }

  .xp-tracks-grid {
    grid-template-columns: 1fr;
    gap: 26px;
  }
}

@media (max-width: 900px) {
  .xp-cases-layout,
  .xp-dual-grid,
  .xp-edu-spotlight {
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
    padding: 44px 0;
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

  .xp-edu-spotlight {
    padding: 24px 20px;
  }

  .xp-footer-grid {
    grid-template-columns: 1fr;
    gap: 22px;
  }
}
</style>
