<script setup lang="ts">
import { toolsData } from '../../../data/tools'
import { promptsData } from '../../../data/prompts'
</script>

<template>
  <div class="home-showcase">
    <section class="showcase-section">
      <div class="showcase-header">
        <h2 class="showcase-title">零基础 3 步逛完本站</h2>
        <a class="showcase-more" href="/kb/roadmap">查看完整学习路线 →</a>
      </div>
      <div class="roadmap-grid">
        <a class="roadmap-card" href="/kb/01-basics">
          <div>
            <span class="roadmap-step">STEP 01 · 科普打底</span>
            <h3>5 分钟看懂 AI 原理与边界</h3>
            <p>用生活类比搞懂大模型、幻觉、Token 与人机协作方式，不再被满屏黑话劝退。</p>
          </div>
          <span class="roadmap-meta">进入 71 原理与边界 →</span>
        </a>
        <a class="roadmap-card" href="/kb/models-guide">
          <div>
            <span class="roadmap-step">STEP 02 · 选对工具</span>
            <h3>挑出免费好用的主力 AI</h3>
            <p>对比 DeepSeek、Kimi、通义千问、ChatGPT、Claude 与 Gemini 的适用场景。</p>
          </div>
          <span class="roadmap-meta">进入 11 大模型选型 →</span>
        </a>
        <a class="roadmap-card" href="/kb/coding-intro">
          <div>
            <span class="roadmap-step">STEP 03 · 实战动手</span>
            <h3>AI 编程、办公与教育应用</h3>
            <p>从 Vibe Coding 建站部署、Excel/PPT 提效到交互式数学实验，学完就能用。</p>
          </div>
          <span class="roadmap-meta">进入 41 AI 编程入门 →</span>
        </a>
      </div>
    </section>

    <section class="showcase-section">
      <div class="showcase-header">
        <h2 class="showcase-title">热门独立专区 · 按需直达</h2>
        <a class="showcase-more" href="/resources/">查看全部学习资源 →</a>
      </div>
      <div class="picks-grid">
        <a class="pick-card" href="/prompts/square">
          <div>
            <div class="pick-tag">独立专区 · AI 提示词广场</div>
            <h4>{{ promptsData.length }} 条高价值模板 & 开源宝库</h4>
            <p>支持 10 类筛选、一键复制、参数示例查看与本地收藏，并收录卡兹克/李继刚等开源入口。</p>
          </div>
        </a>
        <a class="pick-card" href="/tools/">
          <div>
            <div class="pick-tag">独立专区 · AI 工具导航</div>
            <h4>{{ toolsData.length }} 款精选工具（9 大分类）</h4>
            <p>核实开发公司、免费额度、国内直连与优缺点，支持关键词检索与快速筛选。</p>
          </div>
        </a>
        <a class="pick-card" href="/edu/">
          <div>
            <div class="pick-tag">特色专区 · AI + 教育</div>
            <h4>大学生学习、教师备课与数学实验室</h4>
            <p>高数双层推导、文献精读、分层作业，以及可在线拖动的二次函数/导数/概率实验。</p>
          </div>
        </a>
      </div>
    </section>
  </div>
</template>
