<script setup lang="ts">
import PracticeDiagram, { type Exercise } from './PracticeDiagram.vue'
import { computed, ref } from 'vue'

const props = defineProps<{
  mode:
    | Exercise
    | 'timeline'
    | 'attention'
    | 'temperature'
    | 'jagged'
    | 'control'
    | 'levels'
    | 'prompt-debug'
    | 'task-tree'
    | 'verify-loop'
    | 'multi-agent'
    | 'asset-ladder'
    | 'flywheel'
    | 'data-pipeline'
    | 'data-pitfalls'
    | 'app-layers'
    | 'context-window'
    | 'rag-flow'
}>()

/* 1. Timeline (6 leaps) */
const activeJump = ref(2)
const jumps = [
  { num: '01', year: '2018', title: '理解语言', tag: 'BERT', change: '从“单向读取”到“同时看前后文”', analogy: '就像做完形填空，不再只看前半句，而是通读前后再填词。' },
  { num: '02', year: '2019–20', title: '生成语言', tag: 'GPT-2/3', change: '从“理解分类”到“直接创作”', analogy: '给几个例子就能学会翻译、写诗或改写，不再针对单一任务重头训练。' },
  { num: '03', year: '2022.11', title: '对话产品', tag: 'ChatGPT', change: '从“预测下一个词”到“按人类意图对话”', analogy: '通过人类反馈对齐（RLHF），学会听懂需求并多轮追问。' },
  { num: '04', year: '2023', title: '多模态感知', tag: 'GPT-4V / Gemini', change: '从处理文字到结合图像等输入', analogy: '拍一张冰箱照片或报错截图，不用打字描述就能直接分析。' },
  { num: '05', year: '2024–25', title: '深度推理', tag: 'o1 / R1', change: '从“一口气脱口而出”到“先想再答”', analogy: '同一位学生做难题时多给 30 分钟打草稿、验算并自我纠错。' },
  { num: '06', year: '2025–26', title: 'Agent 智能体', tag: 'ReAct / MCP', change: '从“你问它答”到“它自主规划并调用工具”', analogy: '从“百科全书”升级为“能按步骤查资料、写文件、核对结果的实习生”。' }
]
const curJump = computed(() => jumps[activeJump.value])

/* 3. Temperature */
const activeTemp = ref<'0' | '0.7' | '1.5'>('0.7')
const tempMap = {
  '0': {
    label: '0.0 · 严谨考试模式',
    desc: '几乎总选高概率的词，结果可能更稳定，依然会出错。',
    bars: [
      { word: '叠加', pct: 92 },
      { word: '纠缠', pct: 6 },
      { word: '特性', pct: 2 }
    ],
    sample: '提示词：“写一句春日咖啡馆宣传语” → “春日午后，来一杯现磨手冲咖啡。”'
  },
  '0.7': {
    label: '0.7 · 日常平衡模式',
    desc: '以高概率词为主，同时保留一定表达变化，适合日常写作、科普讲解与办公润色。',
    bars: [
      { word: '叠加', pct: 68 },
      { word: '纠缠', pct: 22 },
      { word: '特性', pct: 10 }
    ],
    sample: '提示词：“写一句春日咖啡馆宣传语” → “把春风和浅烘花香，一起装进今天的咖啡杯。”'
  },
  '1.5': {
    label: '1.5 · 脑洞发散模式',
    desc: '大幅拉高冷门词被选中的机会，创意强但容易跑题甚至胡言乱语，只适合头脑风暴。',
    bars: [
      { word: '叠加', pct: 38 },
      { word: '纠缠', pct: 34 },
      { word: '特性', pct: 28 }
    ],
    sample: '提示词：“写一句春日咖啡馆宣传语” → “让微苦的星云在杏花雨里融化成第三杯清晨。”'
  }
}
const curTemp = computed(() => tempMap[activeTemp.value])

/* 5. Control Spectrum */
const activeControl = ref<'hands-off' | 'sweet-spot' | 'micro'>('sweet-spot')
const controlMap = {
  'hands-off': {
    title: '误区一：甩手掌柜（只丢半句话、不验收）',
    desc: '只说“帮我找几个支持我观点的判例”，不提供资料也不核查来源。2023 年美国曾有律师因直接提交 AI 编造的 6 个虚假判例被法庭处罚（Mata v. Avianca）。',
    badge: '高风险：幻觉直接流入终稿'
  },
  'sweet-spot': {
    title: '推荐区间：人做架构师，AI 做执行者',
    desc: '清晰定义“目标、受众、边界条件、参考资料”，把起草与整理交给 AI，最后用客观工具或常识做关键验收。',
    badge: '最佳平衡：省力且可控'
  },
  micro: {
    title: '误区二：微操控制狂（逐字替 AI 决定怎么写）',
    desc: '规定“第一段必须 50 字、第二句必须用排比、必须用这三个词”，把擅长发散与重组的 AI 当成机械打字机，反而比自己写更累。',
    badge: '低效率：限制了模型能力'
  }
}
const curControl = computed(() => controlMap[activeControl.value])

/* 6. Collaboration Levels */
const activeLevel = ref(0)
const levels = [
  {
    lvl: 'Level 1',
    name: '问答式（当搜索/百科用）',
    who: '你提一个问题 → AI 给一段回答',
    example: '日常示例：“用大白话解释什么是通货膨胀？”',
    note: '适合快速查概念、做头脑风暴；遇到需要多步条件或长文输出时效果一般。'
  },
  {
    lvl: 'Level 2',
    name: '委托式（给目标+约束条件）',
    who: '你定义背景、受众、字数与格式 → AI 一次交出可用初稿',
    example: '日常示例：“把这 3 条零散笔记整理成 200 字内周报，分进展与计划两栏。”',
    note: '绝大多数日常办公与学习任务，做到 Level 2 就已经非常高效。'
  },
  {
    lvl: 'Level 3',
    name: '协同式（多轮迭代与交叉挑刺）',
    who: '先确认大纲 → 分段生成 → 新开对话让 AI 挑漏洞',
    example: '学习/编程示例：“先别写完整代码，先列出网页分区和按钮说明，我确认后再写。”',
    note: '适合重要方案、教学设计与从零做个人网页。'
  },
  {
    lvl: 'Level 4',
    name: '编排式（Agent 自主多步执行）',
    who: '人设定目标与验收标准 → AI 自己拆步骤、读文件、调工具、自测修复',
    example: '进阶示例：用 TRAE / Cursor / Codex 在本地仓库完成多文件重构并跑通构建。',
    note: '提醒：Level 4 不是万能钥匙！发一封请假邮件只需要 Level 1–2，无需强上复杂工作流。'
  }
]
const curLevel = computed(() => levels[activeLevel.value])

/* 7. C1: Prompt Debug 4 Steps */
const activeDebug = ref(0)
const debugSteps = [
  { step: '第 1 步', title: '对照预期找差距', body: '先说清楚到底哪里不对：是方向跑偏、太啰嗦、太泛，还是漏掉了关键约束？' },
  { step: '第 2 步', title: '定位缺失积木', body: '方向偏 = 缺背景与受众；风格不对 = 缺样本（Few-shot）；太啰嗦 = 缺字数与格式约束。' },
  { step: '第 3 步', title: '一次只改一处', body: '不要推倒重写 500 字咒语，只补上最缺的那 1 个条件，观察输出变化（少即是多）。' },
  { step: '第 4 步', title: '跑通即存模板', body: '调试到满意后把稳定指令存进模板库，把可变部分留成【参数】，下次直接复用。' }
]
const curDebug = computed(() => debugSteps[activeDebug.value])

/* 8. C2: Task Tree (Exploratory vs Deterministic) */
const taskMode = ref<'explore' | 'plan'>('plan')

/* 9. C3: Verification Checklist */
const verifyScene = ref<'article' | 'data' | 'web'>('article')
const checkedMap = ref<Record<string, boolean>>({})
const verifyScenes = {
  article: {
    label: '写文章 / 报告',
    items: [
      '第一层（逻辑自查）：核心结论是否有原文或事实依据，有没有空洞套话？',
      '第二层（客观核验）：年份、数字、专有名词与外部链接是否逐一打开原文核对？',
      '第三层（交叉挑刺）：是否新开对话让 AI 扮演“挑剔读者”专门找漏洞？'
    ]
  },
  data: {
    label: '做表格 / 算数据',
    items: [
      '第一层（逻辑自查）：分类口径、单位与时间范围是否前后一致？',
      '第二层（客观核验）：加总、百分比与公式结果是否用 Excel / 计算器独立验算？',
      '第三层（边界检查）：是否存在空值、极端值或未标明“待核实”的估算项？'
    ]
  },
  web: {
    label: '做网页 / 小工具',
    items: [
      '第一层（运行检查）：是否在浏览器实际打开并走完核心按钮流程？',
      '第二层（边界测试）：输入空值、极端数值、刷新页面与 390px 手机端是否正常？',
      '第三层（安全隐私）：代码中是否混入个人密钥、Token 或未测试的虚假演示链接？'
    ]
  }
}
const curVerify = computed(() => verifyScenes[verifyScene.value])
function toggleVerifyItem(idx: number) {
  const key = `${verifyScene.value}-${idx}`
  checkedMap.value = { ...checkedMap.value, [key]: !checkedMap.value[key] }
}

/* 10. C4: Single vs Multi-Agent */
const agentMode = ref<'single' | 'multi'>('multi')

/* 11. C5: Asset Ladder (Rules -> Skills -> Custom Agent -> Plugin) */
const activeRung = ref(0)
const rungs = [
  { name: '1. Rules', sub: '一条防线', cost: '成本最低', desc: '把反复踩的坑写成永久生效的规则（如“禁止虚构数据”），每次新对话自动带上。' },
  { name: '2. Skills', sub: '一键流程', cost: '成本中等', desc: '把验证有效的“拆解步骤 + 提示词组合”打包成可触发技能，按需加载。' },
  { name: '3. Custom Agent', sub: '专属队员', cost: '成本较高', desc: '把角色设定 + 规则 + 技能提前装进一个专属助手（如“严谨代码审校员”）。' },
  { name: '4. Plugin', sub: '团队礼包', cost: '生态分发', desc: '把整套能力打包分发给团队或社区复用。提醒：按复用频率选台阶，不为高级而高级。' }
]
const curRung = computed(() => rungs[activeRung.value])

/* 13. D1: 6-Step Data Analysis Pipeline */
const activeDataStep = ref(0)
const dataSteps = [
  { num: '01', title: '问题定义', owner: '人定方向', desc: '先想清楚“我要验证什么假设或回答什么问题”，而不是上来就丢给 AI 一张表让它“随便分析一下”。', tip: '示例：不是“看看这份销售表”，而是“找出复购率最高的客群特征”。' },
  { num: '02', title: '数据获取', owner: '人把关来源', desc: '确认数据字段含义、统计口径与时间范围，区分“维度”（按什么分，如年级/地区）和“指标”（算什么数，如均分/人数）。', tip: '示例：Excel 合并单元格或双表头，需先拆成标准一维明细表。' },
  { num: '03', title: '数据清洗', owner: '人定规则 · AI 执行', desc: '先处理三类脏数据：缺失值（留空/均值/剔除）、异常值（如年龄 200 岁或负分）、格式不一致（如“2026/12/1”与“12月1日”混用）。', tip: '原则：不清洗直接算平均数，结果往往失真。' },
  { num: '04', title: '探索分析', owner: 'AI 算统计 · 人看规律', desc: '让 AI 写 Python 或表格公式计算均值、中位数、分布与相关性，你负责追问“这个异常峰值背后发生了什么”。', tip: '提醒：平均数容易被极端值拉偏，最好同时看中位数。' },
  { num: '05', title: '结论提炼', owner: '人做判断', desc: '区分“同时发生（相关）”和“谁导致谁（因果）”。AI 擅长发现数字关联，但只有人能结合现实常识判断合不合理。', tip: '警惕：冰淇淋销量与溺水人数正相关，真正原因是夏天温度高。' },
  { num: '06', title: '可视化呈现', owner: 'AI 画图 · 人做体检', desc: '用三秒钟图表体检：对比多少用柱状图、看趋势用折线图、看两列连续数字关系用散点图、看比例不超过 5 项用饼图。', tip: '原则：读者 3 秒内看不出结论的图，就是没画好。' }
]
const curDataStep = computed(() => dataSteps[activeDataStep.value])

/* 14. D1: Data Pitfalls */
const activePitfall = ref<'causation' | 'chart'>('causation')

/* 15. D2: App 3 Layers */
const activeAppLayer = ref<'face' | 'brain' | 'diary'>('face')
const appLayerMap = {
  face: {
    title: '1. 脸（界面 / 前端）',
    role: '用户直接看到并点击的部分',
    detail: '包括按钮、表单、排版、颜色和图表。就像餐厅的菜单和装潢——好不好看、点起来顺不顺手，全由它决定。',
    boundary: '纯静态小工具（如番茄钟、数学函数演示）甚至只需要“脸”加浏览器本地记忆就能跑起来。'
  },
  brain: {
    title: '2. 大脑（逻辑 / 后端与 AI）',
    role: '收到操作后真正进行计算与判断的部分',
    detail: '比如：点击“生成评语”后把学生特点拼成提示词发给大模型、判断密码对不对、计算统计指标。就像餐厅后厨。',
    boundary: '关键提醒：涉及 API Key、收费或隐私校验的“大脑”，不能直接暴露在公开网页的前端代码里。'
  },
  diary: {
    title: '3. 日记本（数据 / 存储）',
    role: '让信息在刷新或换设备后依然保留的部分',
    detail: '单机小工具可以用浏览器的 localStorage（本机临时记事本）；需要多人共享或跨设备同步，才需要真正的云端数据库。',
    boundary: '零基础做第一个原型时，建议先用 localStorage 或内存假数据跑通，最后再考虑数据库。'
  }
}
const curAppLayer = computed(() => appLayerMap[activeAppLayer.value])

/* 16. Batch 1: Context Window Memory Demo */
const turnCount = ref(20)
const windowCapacity = 30
const isOverflow = computed(() => turnCount.value > windowCapacity - 6)
const usedPct = computed(() => Math.min(100, Math.round(((turnCount.value + 6) / windowCapacity) * 100)))

/* 17. Batch 1: RAG vs Prompt vs Finetune */
const activeKnowledgeMode = ref<'prompt' | 'rag' | 'finetune'>('rag')
const knowledgeModeMap = {
  prompt: {
    title: '纯提示词（临时塞进对话框）',
    badge: '最简单 · 零成本',
    analogy: '就像进考场前临时背几张小纸条。',
    fit: '适合单份 30 页以内的合同、简历、课程大纲或单次任务规则。',
    limit: '超过窗口容量就塞不下了，且每次新开对话都要重新上传。'
  },
  rag: {
    title: 'RAG 知识库（先查资料再作答）',
    badge: '推荐 · 开卷考试',
    analogy: '就像开卷考试时，先按目录翻书找到对应那一页，再照着书回答。',
    fit: '适合几百份课件、公司制度、个人笔记或需要“有出处可查”的问答。',
    limit: '依赖资料切分和检索质量；如果原文里压根没写，再怎么检也找不到。'
  },
  finetune: {
    title: '模型微调（Fine-tuning）',
    badge: '重投入 · 改写文风与格式',
    analogy: '就像脱产集训三个月，把某种固定写法或行业黑话练成肌肉记忆。',
    fit: '适合有成千上万条标准标注数据、需要稳定输出特定格式或专业术语的团队。',
    limit: '普通人几乎用不到；而且微调学的是“说话风格”，不适合用来背会实时更新的事实。'
  }
}
const curKnowledgeMode = computed(() => knowledgeModeMap[activeKnowledgeMode.value])
</script>

<template>
  <div class="xp-lab-card">
    <PracticeDiagram v-if="mode === 'prompt-builder' || mode === 'evidence' || mode === 'agent-loop' || mode === 'git-revert'" :key="mode" :mode="mode" />
    <!-- 1. Timeline -->
    <div v-else-if="mode === 'timeline'">
      <div class="xp-lab-head">
        <strong>六个能力侧面 · 年份为代表性应用时期</strong>
        <span>点击下方节点查看每次跃迁</span>
      </div>
      <div class="xp-jump-row" role="group" aria-label="AI 能力跳跃节点">
        <button
          v-for="(j, i) in jumps"
          :key="j.num"
          type="button"
          class="xp-jump-btn"
          :class="{ active: activeJump === i }"
          @click="activeJump = i"
        >
          <span class="xp-jump-num">{{ j.num }}</span>
          <strong>{{ j.title }}</strong>
          <em>{{ j.year }}</em>
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curJump.num }} {{ curJump.title }}（{{ curJump.tag }}）</strong>
          <span class="xp-detail-pill">{{ curJump.change }}</span>
        </div>
        <p>{{ curJump.analogy }}</p>
      </div>
    </div>

    <!-- 2. Attention: RNN vs Transformer -->
    <div v-else-if="mode === 'attention'">
      <div class="xp-lab-head">
        <strong>原理解析 · 为什么 2017 年 Transformer 改变了游戏规则？</strong>
        <span>从“排队读书”到“一眼扫全页”</span>
      </div>
      <div class="xp-attn-grid">
        <div class="xp-attn-box">
          <div class="xp-attn-title">早期模型（RNN）：逐词串行</div>
          <svg viewBox="0 0 320 96" class="xp-svg" role="img" aria-label="RNN 逐词串行读取示意图">
            <rect x="10" y="24" width="48" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="78" y="24" width="54" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="152" y="24" width="40" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="212" y="24" width="40" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="270" y="24" width="42" height="30" rx="6" fill="var(--xp-amber-soft)" stroke="var(--xp-amber)" />
            <text x="34" y="43" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">I</text>
            <text x="105" y="43" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">arrived</text>
            <text x="172" y="43" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">at</text>
            <text x="232" y="43" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">the</text>
            <text x="291" y="43" text-anchor="middle" font-size="11" fill="var(--xp-amber)" font-weight="700">bank</text>
            <path d="M58 39 H76 M132 39 H150 M192 39 H210 M252 39 H268" stroke="var(--xp-text-3)" stroke-width="1.5" />
            <text x="160" y="78" text-anchor="middle" font-size="11" fill="var(--xp-text-3)">必须读完上一个词，才能处理下一个，长句易遗忘</text>
          </svg>
        </div>

        <div class="xp-attn-box highlight">
          <div class="xp-attn-title">Transformer：自注意力全局并行</div>
          <svg viewBox="0 0 320 96" class="xp-svg" role="img" aria-label="Transformer 全局并行自注意力示意图">
            <path d="M34 26 Q162 -4 291 26" fill="none" stroke="var(--xp-brand)" stroke-width="1.4" opacity="0.55" />
            <path d="M105 26 Q198 4 291 26" fill="none" stroke="var(--xp-brand)" stroke-width="2.2" />
            <path d="M172 26 Q231 12 291 26" fill="none" stroke="var(--xp-teal)" stroke-width="1.3" opacity="0.6" />
            <rect x="10" y="26" width="48" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="78" y="26" width="54" height="30" rx="6" fill="var(--xp-brand-soft)" stroke="var(--xp-brand)" />
            <rect x="152" y="26" width="40" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="212" y="26" width="40" height="30" rx="6" fill="var(--xp-surface)" stroke="var(--xp-border)" />
            <rect x="270" y="26" width="42" height="30" rx="6" fill="var(--xp-brand-soft)" stroke="var(--xp-brand)" />
            <text x="34" y="45" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">river</text>
            <text x="105" y="45" text-anchor="middle" font-size="11" fill="var(--xp-brand)" font-weight="700">arrived</text>
            <text x="172" y="45" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">at</text>
            <text x="232" y="45" text-anchor="middle" font-size="11" fill="var(--xp-text-1)">the</text>
            <text x="291" y="45" text-anchor="middle" font-size="11" fill="var(--xp-brand)" font-weight="700">bank</text>
            <text x="160" y="78" text-anchor="middle" font-size="11" fill="var(--xp-brand)">所有词同时关联，直接分辨 bank 是“银行”还是“河岸”</text>
          </svg>
        </div>
      </div>
    </div>

    <!-- 3. Temperature -->
    <div v-else-if="mode === 'temperature'">
      <div class="xp-lab-head">
        <strong>互动演示 · Temperature（温度）如何决定 AI 稳重还是发散？</strong>
        <span>切换温度观察下一个词的概率分布</span>
      </div>
      <div class="xp-seg-row" role="group" aria-label="Temperature 档位切换">
        <button type="button" class="xp-seg-btn" :class="{ active: activeTemp === '0' }" @click="activeTemp = '0'">0.0 严谨</button>
        <button type="button" class="xp-seg-btn" :class="{ active: activeTemp === '0.7' }" @click="activeTemp = '0.7'">0.7 平衡</button>
        <button type="button" class="xp-seg-btn" :class="{ active: activeTemp === '1.5' }" @click="activeTemp = '1.5'">1.5 发散</button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curTemp.label }}</strong>
        </div>
        <p>{{ curTemp.desc }}</p>
        <div class="xp-bars">
          <div v-for="b in curTemp.bars" :key="b.word" class="xp-bar-row">
            <span class="xp-bar-lbl">{{ b.word }}</span>
            <div class="xp-bar-track"><div class="xp-bar-fill" :style="{ width: `${b.pct}%` }"></div></div>
            <span class="xp-bar-pct">{{ b.pct }}%</span>
          </div>
        </div>
        <p class="xp-sample-line">{{ curTemp.sample }}</p>
      </div>
    </div>

    <!-- 4. Jagged Frontier -->
    <div v-else-if="mode === 'jagged'">
      <div class="xp-lab-head">
        <strong>能力真相 · AI 的“锯齿状能力边界”</strong>
        <span>能拿数学竞赛金牌，却可能在常识题上翻车</span>
      </div>
      <svg viewBox="0 0 460 190" class="xp-svg" role="img" aria-label="AI 锯齿状能力分布示意图">
        <line x1="36" y1="150" x2="438" y2="150" stroke="var(--xp-border)" stroke-width="1.5" />
        <line x1="36" y1="22" x2="36" y2="150" stroke="var(--xp-border)" stroke-width="1.5" />
        <!-- Human expectation dashed line -->
        <line x1="56" y1="116" x2="416" y2="62" stroke="var(--xp-text-3)" stroke-width="1.4" stroke-dasharray="5 4" />
        <text x="342" y="54" font-size="10.5" fill="var(--xp-text-3)">人类直觉预期</text>
        <!-- Jagged AI actual frontier -->
        <polyline
          points="66,46 146,42 226,126 306,48 396,132"
          fill="none"
          stroke="var(--xp-teal)"
          stroke-width="2.6"
          stroke-linejoin="round"
        />
        <circle cx="66" cy="46" r="4.5" fill="var(--xp-brand)" />
        <circle cx="146" cy="42" r="4.5" fill="var(--xp-brand)" />
        <circle cx="226" cy="126" r="5" fill="var(--xp-amber)" />
        <circle cx="306" cy="48" r="4.5" fill="var(--xp-brand)" />
        <circle cx="396" cy="132" r="5" fill="var(--xp-amber)" />
        <g font-size="10.5" text-anchor="middle">
          <text x="66" y="34" fill="var(--xp-brand)" font-weight="700">创意写作</text>
          <text x="146" y="30" fill="var(--xp-brand)" font-weight="700">高数/竞赛题</text>
          <text x="226" y="143" fill="var(--xp-amber)" font-weight="700">读模拟时钟</text>
          <text x="306" y="36" fill="var(--xp-brand)" font-weight="700">文本摘要</text>
          <text x="396" y="146" fill="var(--xp-amber)" font-weight="700">简单逻辑陷阱</text>
          <text x="66" y="168" fill="var(--xp-text-2)">强项</text>
          <text x="146" y="168" fill="var(--xp-text-2)">强项</text>
          <text x="226" y="168" fill="var(--xp-amber)">盲区</text>
          <text x="306" y="168" fill="var(--xp-text-2)">强项</text>
          <text x="396" y="168" fill="var(--xp-amber)">盲区</text>
        </g>
      </svg>
    </div>

    <!-- 5. Control Spectrum -->
    <div v-else-if="mode === 'control'">
      <div class="xp-lab-head">
        <strong>协作刻度 · 为什么不能“甩手不管”，也不能“事事微操”？</strong>
        <span>点击三个区间对比结果</span>
      </div>
      <div class="xp-seg-row" role="group" aria-label="人机控制度区间">
        <button type="button" class="xp-seg-btn" :class="{ active: activeControl === 'hands-off' }" @click="activeControl = 'hands-off'">甩手掌柜</button>
        <button type="button" class="xp-seg-btn" :class="{ active: activeControl === 'sweet-spot' }" @click="activeControl = 'sweet-spot'">架构师区间 ✓</button>
        <button type="button" class="xp-seg-btn" :class="{ active: activeControl === 'micro' }" @click="activeControl = 'micro'">微操控制狂</button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curControl.title }}</strong>
          <span class="xp-detail-pill">{{ curControl.badge }}</span>
        </div>
        <p>{{ curControl.desc }}</p>
      </div>
    </div>

    <!-- 6. 4 Collaboration Levels -->
    <div v-else-if="mode === 'levels'" class="xp-levels-wrap">
      <div class="xp-lab-head">
        <strong>进阶阶梯 · 人机协作的 4 个层级（Level 1 → Level 4）</strong>
        <span>点击每一级看日常对应场景</span>
      </div>
      <div class="xp-seg-row four" role="group" aria-label="人机协作四层级">
        <button
          v-for="(l, idx) in levels"
          :key="l.lvl"
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeLevel === idx }"
          @click="activeLevel = idx"
        >
          {{ l.lvl }}
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curLevel.lvl }} · {{ curLevel.name }}</strong>
        </div>
        <p><strong>怎么合作：</strong>{{ curLevel.who }}</p>
        <p>{{ curLevel.example }}</p>
        <p class="xp-sample-line">{{ curLevel.note }}</p>
      </div>
    </div>

    <!-- 7. C1: Prompt Debug 4 Steps -->
    <div v-else-if="mode === 'prompt-debug'">
      <div class="xp-lab-head">
        <strong>调试图解 · Prompt 第一轮没答好，按 4 步精准修改</strong>
        <span>少即是多：每次只补最缺的那 1 个条件</span>
      </div>
      <div class="xp-seg-row four" role="group" aria-label="Prompt 调试四步">
        <button
          v-for="(d, idx) in debugSteps"
          :key="d.step"
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeDebug === idx }"
          @click="activeDebug = idx"
        >
          {{ d.step }}
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curDebug.step }} · {{ curDebug.title }}</strong>
        </div>
        <p>{{ curDebug.body }}</p>
      </div>
    </div>

    <!-- 8. C2: Task Decomposition & Intermediate Artifacts -->
    <div v-else-if="mode === 'task-tree'">
      <div class="xp-lab-head">
        <strong>拆解图解 · 复杂任务别直接要终稿，先确认“中间产物”</strong>
        <span>每一步先留检查点，返工成本最低</span>
      </div>
      <svg viewBox="0 0 460 116" class="xp-svg" role="img" aria-label="任务拆解与中间检查点示意图">
        <rect x="10" y="34" width="96" height="44" rx="8" fill="var(--xp-surface)" stroke="var(--xp-border)" />
        <text x="58" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--xp-text-1)">1. 大目标</text>
        <text x="58" y="69" text-anchor="middle" font-size="10" fill="var(--xp-text-3)">先说清做给谁</text>
        <path d="M108 56 H128" stroke="var(--xp-brand)" stroke-width="1.8" />
        <rect x="130" y="34" width="102" height="44" rx="8" fill="var(--xp-brand-soft)" stroke="var(--xp-brand)" />
        <text x="181" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--xp-brand)">2. 中间产物</text>
        <text x="181" y="69" text-anchor="middle" font-size="10" fill="var(--xp-brand)">大纲 / 草图 / 清单</text>
        <path d="M234 56 H254" stroke="var(--xp-brand)" stroke-width="1.8" />
        <rect x="256" y="34" width="90" height="44" rx="8" fill="var(--xp-surface)" stroke="var(--xp-teal)" />
        <text x="301" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--xp-teal)">3. 人确认</text>
        <text x="301" y="69" text-anchor="middle" font-size="10" fill="var(--xp-text-3)">纠偏后再展开</text>
        <path d="M348 56 H368" stroke="var(--xp-teal)" stroke-width="1.8" />
        <rect x="370" y="34" width="80" height="44" rx="8" fill="var(--xp-surface)" stroke="var(--xp-border)" />
        <text x="410" y="53" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--xp-text-1)">4. 终稿</text>
        <text x="410" y="69" text-anchor="middle" font-size="10" fill="var(--xp-text-3)">逐项验收</text>
      </svg>
      <div class="xp-seg-row" style="grid-template-columns: 1fr 1fr; margin-top: 12px;" role="group" aria-label="任务类型切换">
        <button type="button" class="xp-seg-btn" :class="{ active: taskMode === 'plan' }" @click="taskMode = 'plan'">确定型任务（先定方案再做）</button>
        <button type="button" class="xp-seg-btn" :class="{ active: taskMode === 'explore' }" @click="taskMode = 'explore'">探索型任务（边做边改）</button>
      </div>
      <div class="xp-lab-detail">
        <p v-if="taskMode === 'plan'">
          <strong>确定型任务：</strong>目标明确（如写周报、做表格、按模板搭网页），先让 AI 列结构与步骤，确认后再一次生成。
        </p>
        <p v-else>
          <strong>探索型任务：</strong>刚开始方向模糊（如找选题、设计个人作品），先用小原型或 3 个备选方向试探，每轮只改 1–2 个点。
        </p>
      </div>
    </div>

    <!-- 9. C3: Verification Loop Interactive Checklist -->
    <div v-else-if="mode === 'verify-loop'">
      <div class="xp-lab-head">
        <strong>验收交互卡 · 逐项检查你的草稿</strong>
        <span>切换场景并逐项勾选自查</span>
      </div>
      <div class="xp-seg-row" role="group" aria-label="验收场景切换">
        <button
          v-for="(sc, key) in verifyScenes"
          :key="key"
          type="button"
          class="xp-seg-btn"
          :class="{ active: verifyScene === key }"
          @click="verifyScene = key as 'article' | 'data' | 'web'"
        >
          {{ sc.label }}
        </button>
      </div>
      <div class="xp-lab-detail">
        <ul class="xp-verify-list">
          <li v-for="(item, idx) in curVerify.items" :key="item">
            <label class="xp-verify-item">
              <input
                type="checkbox"
                :checked="!!checkedMap[`${verifyScene}-${idx}`]"
                @change="toggleVerifyItem(idx)"
              />
              <span>{{ item }}</span>
            </label>
          </li>
        </ul>
      </div>
    </div>

    <!-- 10. C4: Multi-Agent Role Isolation -->
    <div v-else-if="mode === 'multi-agent'">
      <div class="xp-lab-head">
        <strong>协作架构 · 什么时候单 AI 够用，什么时候拆“多 Agent”？</strong>
        <span>核心价值：角色隔离与精简交接，不盲目堆数量</span>
      </div>
      <div class="xp-seg-row" style="grid-template-columns: 1fr 1fr;" role="group" aria-label="Agent 架构选择">
        <button type="button" class="xp-seg-btn" :class="{ active: agentMode === 'single' }" @click="agentMode = 'single'">单 Agent 足够（80% 日常任务）</button>
        <button type="button" class="xp-seg-btn" :class="{ active: agentMode === 'multi' }" @click="agentMode = 'multi'">多 Agent 分工（复杂/高风险任务）</button>
      </div>
      <div v-if="agentMode === 'single'" class="xp-lab-detail">
        <p><strong>适用场景：</strong>写文章、查资料、做单页小工具、日常问答。</p>
        <p><strong>提醒：</strong>简单任务强开 10 个子 Agent 只会增加沟通损耗与报错概率，先把单步流程跑顺更重要。</p>
      </div>
      <div v-else class="xp-lab-detail">
        <svg viewBox="0 0 460 100" class="xp-svg" role="img" aria-label="执行者与审校者角色隔离示意图" style="margin-bottom: 10px;">
          <rect x="12" y="24" width="116" height="48" rx="8" fill="var(--xp-surface)" stroke="var(--xp-brand)" />
          <text x="70" y="45" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--xp-brand)">Agent A · 执行者</text>
          <text x="70" y="61" text-anchor="middle" font-size="10" fill="var(--xp-text-3)">专心起草/改代码</text>
          <path d="M130 48 H172" stroke="var(--xp-text-3)" stroke-width="1.6" />
          <rect x="174" y="24" width="112" height="48" rx="8" fill="var(--xp-bg)" stroke="var(--xp-border)" />
          <text x="230" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="var(--xp-text-1)">精简交接单</text>
          <text x="230" y="61" text-anchor="middle" font-size="10" fill="var(--xp-text-3)">只传产物与目标</text>
          <path d="M288 48 H330" stroke="var(--xp-teal)" stroke-width="1.6" />
          <rect x="332" y="24" width="116" height="48" rx="8" fill="var(--xp-surface)" stroke="var(--xp-teal)" />
          <text x="390" y="45" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--xp-teal)">Agent B · 审校者</text>
          <text x="390" y="61" text-anchor="middle" font-size="10" fill="var(--xp-text-3)">独立挑刺不护短</text>
        </svg>
        <p><strong>为什么有效：</strong>干净的“审校者”没有上一轮的思考包袱，不会替原草稿自我辩护；传递“精简交接单”也能避免上下文爆满失忆。</p>
      </div>
    </div>

    <!-- 11. C5: Asset Ladder -->
    <div v-else-if="mode === 'asset-ladder'">
      <div class="xp-lab-head">
        <strong>沉淀阶梯 · 别让好 Prompt 随对话关闭而蒸发（4 个台阶）</strong>
        <span>匹配复用频率，不盲目过度封装</span>
      </div>
      <div class="xp-seg-row four" role="group" aria-label="沉淀四级台阶">
        <button
          v-for="(r, idx) in rungs"
          :key="r.name"
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeRung === idx }"
          @click="activeRung = idx"
        >
          {{ r.name }}
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curRung.name }} · {{ curRung.sub }}</strong>
          <span class="xp-detail-pill">{{ curRung.cost }}</span>
        </div>
        <p>{{ curRung.desc }}</p>
      </div>
    </div>

    <!-- 12. C5: Automation Flywheel -->
    <div v-else-if="mode === 'flywheel'">
      <div class="xp-lab-head">
        <strong>自动化飞轮 · When（触发）→ Do（执行）→ Output（输出）</strong>
        <span>铁律：绝不自动化还没手工跑通的流程</span>
      </div>
      <svg viewBox="0 0 460 112" class="xp-svg" role="img" aria-label="When Do Output 与经验飞轮示意图">
        <rect x="14" y="28" width="126" height="54" rx="10" fill="var(--xp-surface)" stroke="var(--xp-border)" />
        <text x="77" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-brand)">1. When 触发</text>
        <text x="77" y="67" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">定时 / 收到新文件</text>
        <path d="M142 55 H166" stroke="var(--xp-brand)" stroke-width="1.8" />
        <rect x="168" y="28" width="126" height="54" rx="10" fill="var(--xp-brand-soft)" stroke="var(--xp-brand)" />
        <text x="231" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-brand)">2. Do 执行</text>
        <text x="231" y="67" text-anchor="middle" font-size="10.5" fill="var(--xp-brand)">调用已验证的 Skill</text>
        <path d="M296 55 H320" stroke="var(--xp-teal)" stroke-width="1.8" />
        <rect x="322" y="28" width="126" height="54" rx="10" fill="var(--xp-surface)" stroke="var(--xp-teal)" />
        <text x="385" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-teal)">3. Output 输出</text>
        <text x="385" y="67" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">写草稿 + 人工确认</text>
      </svg>
    </div>

    <!-- 13. D1: 6-Step Data Analysis Pipeline -->
    <div v-else-if="mode === 'data-pipeline'">
      <div class="xp-lab-head">
        <strong>图解交互 · AI 数据分析六步工作流</strong>
        <span>你当“架构师”（定问题与信不信），AI 当“执行者”（清洗、计算与画图）</span>
      </div>
      <div class="xp-jump-row" role="group" aria-label="数据分析六步节点">
        <button
          v-for="(s, i) in dataSteps"
          :key="s.num"
          type="button"
          class="xp-jump-btn"
          :class="{ active: activeDataStep === i }"
          @click="activeDataStep = i"
        >
          <span class="xp-jump-num">{{ s.num }}</span>
          <strong>{{ s.title }}</strong>
          <em>{{ s.owner }}</em>
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curDataStep.num }} {{ curDataStep.title }}</strong>
          <span class="xp-detail-pill">{{ curDataStep.owner }}</span>
        </div>
        <p>{{ curDataStep.desc }}</p>
        <p class="xp-sample-line">{{ curDataStep.tip }}</p>
      </div>
    </div>

    <!-- 14. D1: Data Pitfalls (Correlation vs Causation & Chart Checkup) -->
    <div v-else-if="mode === 'data-pitfalls'">
      <div class="xp-lab-head">
        <strong>避坑图解 · AI 分析报告最容易骗过人的两个陷阱</strong>
        <span>切换查看：伪因果陷阱 / 图表选型体检</span>
      </div>
      <div class="xp-seg-row" role="group" aria-label="数据分析常见陷阱">
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activePitfall === 'causation' }"
          @click="activePitfall = 'causation'"
        >
          陷阱 1：相关 ≠ 因果
        </button>
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activePitfall === 'chart' }"
          @click="activePitfall = 'chart'"
        >
          陷阱 2：图表选错类型
        </button>
      </div>

      <div v-if="activePitfall === 'causation'" class="xp-lab-detail">
        <svg viewBox="0 0 460 132" class="xp-svg" role="img" aria-label="相关不等于因果：气温同时影响冰淇淋销量与户外冲突示意图">
          <rect x="165" y="10" width="130" height="36" rx="8" fill="var(--xp-amber-soft)" stroke="var(--xp-amber)" />
          <text x="230" y="32" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-amber)">隐藏变量：夏季高温</text>
          <path d="M195 46 L95 76" stroke="var(--xp-amber)" stroke-width="1.8" />
          <path d="M265 46 L365 76" stroke="var(--xp-amber)" stroke-width="1.8" />
          <rect x="18" y="78" width="154" height="40" rx="8" fill="var(--xp-surface)" stroke="var(--xp-border)" />
          <text x="95" y="102" text-anchor="middle" font-size="12" font-weight="600" fill="var(--xp-text-1)">冰淇淋销量上升</text>
          <rect x="288" y="78" width="154" height="40" rx="8" fill="var(--xp-surface)" stroke="var(--xp-border)" />
          <text x="365" y="102" text-anchor="middle" font-size="12" font-weight="600" fill="var(--xp-text-1)">户外治安事件上升</text>
          <path d="M174 98 H284" stroke="var(--xp-text-3)" stroke-width="1.5" stroke-dasharray="4 3" />
          <text x="229" y="92" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">仅同步变化，并非因果</text>
        </svg>
        <p style="margin-top: 8px !important;">数据里两列数字同升同降，只代表它们<strong>相关</strong>；AI 不会自动知道背后藏着“天气变热”这个共同原因，结论必须由人把关。</p>
      </div>

      <div v-else class="xp-lab-detail">
        <div class="xp-attn-grid">
          <div class="xp-attn-box">
            <div class="xp-attn-title">错误示范：用柱状图画 100 个国家相关性</div>
            <svg viewBox="0 0 220 90" class="xp-svg" role="img" aria-label="柱状图过于拥挤无法看出相关性">
              <rect x="18" y="22" width="10" height="46" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="32" y="34" width="10" height="34" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="46" y="18" width="10" height="50" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="60" y="40" width="10" height="28" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="74" y="28" width="10" height="40" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="88" y="15" width="10" height="53" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="102" y="36" width="10" height="32" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="116" y="25" width="10" height="43" fill="var(--xp-text-3)" opacity="0.45" />
              <rect x="130" y="44" width="10" height="24" fill="var(--xp-text-3)" opacity="0.45" />
              <text x="110" y="82" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">柱子挤成一团，看不出趋势关系</text>
            </svg>
          </div>
          <div class="xp-attn-box highlight">
            <div class="xp-attn-title">正确示范：用散点图看两列数字关系</div>
            <svg viewBox="0 0 220 90" class="xp-svg" role="img" aria-label="散点图清晰呈现正相关趋势">
              <line x1="22" y1="68" x2="202" y2="68" stroke="var(--xp-border)" stroke-width="1.2" />
              <line x1="22" y1="14" x2="22" y2="68" stroke="var(--xp-border)" stroke-width="1.2" />
              <line x1="30" y1="60" x2="188" y2="20" stroke="var(--xp-brand)" stroke-width="1.4" stroke-dasharray="4 3" />
              <circle cx="42" cy="56" r="3.5" fill="var(--xp-brand)" />
              <circle cx="64" cy="50" r="3.5" fill="var(--xp-brand)" />
              <circle cx="88" cy="46" r="3.5" fill="var(--xp-brand)" />
              <circle cx="110" cy="39" r="3.5" fill="var(--xp-brand)" />
              <circle cx="136" cy="31" r="3.5" fill="var(--xp-brand)" />
              <circle cx="162" cy="28" r="3.5" fill="var(--xp-brand)" />
              <circle cx="182" cy="21" r="3.5" fill="var(--xp-brand)" />
              <text x="112" y="82" text-anchor="middle" font-size="10.5" fill="var(--xp-brand)">3 秒看懂：人均收入越高，得分越靠右上</text>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- 15. D2: App 3 Layers (Face + Brain + Diary) -->
    <div v-else-if="mode === 'app-layers'">
      <div class="xp-lab-head">
        <strong>通俗解剖 · 任何软件都由“脸 + 大脑 + 日记本”三层组成</strong>
        <span>点击下面三层，看懂 AI 帮你写代码时到底在写什么</span>
      </div>
      <svg viewBox="0 0 460 104" class="xp-svg" style="margin-bottom: 12px;" role="img" aria-label="软件三层结构：脸界面、大脑逻辑、日记本数据示意图">
        <rect x="14" y="20" width="128" height="62" rx="10" :fill="activeAppLayer === 'face' ? 'var(--xp-brand-soft)' : 'var(--xp-surface)'" :stroke="activeAppLayer === 'face' ? 'var(--xp-brand)' : 'var(--xp-border)'" />
        <text x="78" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--xp-brand)">脸 · 界面（前端）</text>
        <text x="78" y="65" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">按钮 / 页面 / 图表</text>
        <path d="M144 51 H166" stroke="var(--xp-text-3)" stroke-width="1.6" />
        <rect x="168" y="20" width="128" height="62" rx="10" :fill="activeAppLayer === 'brain' ? 'var(--xp-teal-soft)' : 'var(--xp-surface)'" :stroke="activeAppLayer === 'brain' ? 'var(--xp-teal)' : 'var(--xp-border)'" />
        <text x="232" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--xp-teal)">大脑 · 逻辑（后端）</text>
        <text x="232" y="65" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">计算 / 规则 / 调 AI</text>
        <path d="M298 51 H320" stroke="var(--xp-text-3)" stroke-width="1.6" />
        <rect x="322" y="20" width="124" height="62" rx="10" :fill="activeAppLayer === 'diary' ? 'var(--xp-amber-soft)' : 'var(--xp-surface)'" :stroke="activeAppLayer === 'diary' ? 'var(--xp-amber)' : 'var(--xp-border)'" />
        <text x="384" y="45" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--xp-amber)">日记本 · 数据存储</text>
        <text x="384" y="65" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">本地缓存 / 数据库</text>
      </svg>
      <div class="xp-seg-row" role="group" aria-label="软件三层结构切换">
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeAppLayer === 'face' }"
          @click="activeAppLayer = 'face'"
        >
          1. 脸（界面）
        </button>
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeAppLayer === 'brain' }"
          @click="activeAppLayer = 'brain'"
        >
          2. 大脑（逻辑）
        </button>
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeAppLayer === 'diary' }"
          @click="activeAppLayer = 'diary'"
        >
          3. 日记本（数据）
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curAppLayer.title }}</strong>
          <span class="xp-detail-pill">{{ curAppLayer.role }}</span>
        </div>
        <p>{{ curAppLayer.detail }}</p>
        <p class="xp-sample-line">{{ curAppLayer.boundary }}</p>
      </div>
    </div>

    <!-- 16. Batch 1: Context Window Memory Demo -->
    <div v-else-if="mode === 'context-window'">
      <div class="xp-lab-head">
        <strong>交互演示 · 为什么聊久了 AI 会“忘记开头说过的话”？</strong>
        <span>拖动滑块模拟对话轮次增长</span>
      </div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;flex-wrap:wrap;">
        <label for="xp-turn-slider" style="font-size:13.5px;font-weight:600;color:var(--xp-text-1);">
          当前对话已进行：{{ turnCount }} 轮（系统规则固定占 6 份空间）
        </label>
        <input
          id="xp-turn-slider"
          v-model.number="turnCount"
          type="range"
          min="4"
          max="36"
          step="2"
          style="flex:1;min-width:160px;accent-color:var(--xp-brand);"
        />
      </div>
      <div class="xp-bar-track" style="height:14px;margin-bottom:10px;">
        <div
          class="xp-bar-fill"
          :style="{
            width: usedPct + '%',
            background: isOverflow ? 'var(--xp-amber)' : 'var(--xp-brand)'
          }"
        />
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>上下文窗口占用率：{{ usedPct }}%</strong>
          <span class="xp-detail-pill">{{ isOverflow ? '已触发遗忘：早期对话被挤出窗口' : '记忆充裕：开头约定仍清晰可见' }}</span>
        </div>
        <p v-if="!isOverflow">
          AI 每次回答都会把“系统规则 + 前 {{ turnCount }} 轮对话 + 你的新问题”一起打包重读。现在桌子还放得下，你的要求它都记得。
        </p>
        <p v-else>
          桌子已经放不下了！最早的几轮需求、你上传的参考资料会被“挤出窗口”或被强行压缩——这就是为什么改代码改到第 30 轮时，AI 突然开始“失忆”或乱改。<strong>解决办法：把关键结论总结成 5 行，新开一个对话继续。</strong>
        </p>
      </div>
    </div>

    <!-- 17. Batch 1: RAG vs Prompt vs Finetune -->
    <div v-else-if="mode === 'rag-flow'">
      <div class="xp-lab-head">
        <strong>原理图解 · RAG（开卷考试）vs 提示词 vs 微调</strong>
        <span>点击下方三种路线对比适用边界</span>
      </div>
      <svg viewBox="0 0 460 98" class="xp-svg" style="margin-bottom: 12px;" role="img" aria-label="RAG 三步工作流：资料切分入库、按问题检索片段、带着原文作答">
        <rect x="12" y="18" width="126" height="58" rx="10" fill="var(--xp-surface)" stroke="var(--xp-border)" />
        <text x="75" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-brand)">1. 资料切片建库</text>
        <text x="75" y="60" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">PDF / 笔记拆成段落</text>
        <path d="M140 47 H162" stroke="var(--xp-brand)" stroke-width="1.6" />
        <rect x="164" y="18" width="130" height="58" rx="10" fill="var(--xp-brand-soft)" stroke="var(--xp-brand)" />
        <text x="229" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-brand)">2. 检索最相关页</text>
        <text x="229" y="60" text-anchor="middle" font-size="10.5" fill="var(--xp-brand)">只挑与提问相关的片段</text>
        <path d="M296 47 H318" stroke="var(--xp-teal)" stroke-width="1.6" />
        <rect x="320" y="18" width="128" height="58" rx="10" fill="var(--xp-surface)" stroke="var(--xp-teal)" />
        <text x="384" y="42" text-anchor="middle" font-size="12" font-weight="700" fill="var(--xp-teal)">3. 带着原文作答</text>
        <text x="384" y="60" text-anchor="middle" font-size="10.5" fill="var(--xp-text-3)">有据可查、大幅减少幻觉</text>
      </svg>
      <div class="xp-seg-row" role="group" aria-label="知识增强方案对比">
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeKnowledgeMode === 'prompt' }"
          @click="activeKnowledgeMode = 'prompt'"
        >
          纯提示词
        </button>
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeKnowledgeMode === 'rag' }"
          @click="activeKnowledgeMode = 'rag'"
        >
          RAG 知识库
        </button>
        <button
          type="button"
          class="xp-seg-btn"
          :class="{ active: activeKnowledgeMode === 'finetune' }"
          @click="activeKnowledgeMode = 'finetune'"
        >
          模型微调
        </button>
      </div>
      <div class="xp-lab-detail">
        <div class="xp-detail-top">
          <strong>{{ curKnowledgeMode.title }}</strong>
          <span class="xp-detail-pill">{{ curKnowledgeMode.badge }}</span>
        </div>
        <p>{{ curKnowledgeMode.analogy }} {{ curKnowledgeMode.fit }}</p>
        <p class="xp-sample-line">边界提醒：{{ curKnowledgeMode.limit }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.xp-lab-card {
  margin: 22px 0 26px;
  padding: 18px 20px;
  border-radius: var(--xp-radius-card);
  border: 1px solid var(--xp-border);
  background: var(--xp-bg);
}

.xp-lab-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}

.xp-lab-head strong {
  font-size: 15px;
  color: var(--xp-text-1);
}

.xp-lab-head span {
  font-size: 12.5px;
  color: var(--xp-text-3);
}

.xp-jump-row {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.xp-jump-btn {
  padding: 9px 8px;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.xp-jump-btn.active {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: var(--xp-brand-ink);
}

.xp-jump-btn.active strong {
  color: var(--xp-brand-ink);
}

.xp-jump-num {
  font-size: 11px;
  font-weight: 700;
  opacity: 0.8;
}

.xp-jump-btn strong {
  font-size: 12.5px;
}

.xp-jump-btn em {
  font-style: normal;
  font-size: 11px;
  opacity: 0.8;
}

.xp-seg-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.xp-seg-row.four {
  grid-template-columns: repeat(4, 1fr);
}

.xp-seg-btn {
  min-height: 40px;
  padding: 6px 10px;
  border-radius: var(--xp-radius-btn);
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
  color: var(--xp-text-1);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.xp-seg-btn.active {
  background: var(--xp-brand);
  border-color: var(--xp-brand);
  color: var(--xp-brand-ink);
}

.xp-lab-detail {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-detail-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 6px;
}

.xp-detail-top strong {
  font-size: 14.5px;
  color: var(--xp-text-1);
}

.xp-detail-pill {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--xp-brand-soft);
  color: var(--xp-brand);
}

.xp-lab-detail p {
  margin: 4px 0 !important;
  font-size: 14px !important;
  line-height: 1.65 !important;
  color: var(--xp-text-2);
}

.xp-sample-line {
  margin-top: 8px !important;
  padding-top: 8px;
  border-top: 1px dashed var(--xp-border);
  color: var(--xp-text-1) !important;
  font-size: 13.5px !important;
}

.xp-attn-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.xp-attn-box {
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--xp-border);
  background: var(--xp-surface);
}

.xp-attn-box.highlight {
  border-color: var(--xp-brand);
}

.xp-attn-title {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--xp-text-1);
}

.xp-svg {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 8px;
  background: var(--xp-bg);
}

.xp-bars {
  display: grid;
  gap: 6px;
  margin: 10px 0;
}

.xp-bar-row {
  display: grid;
  grid-template-columns: 44px 1fr 40px;
  align-items: center;
  gap: 8px;
  font-size: 12.5px;
}

.xp-bar-lbl {
  font-weight: 600;
  color: var(--xp-text-1);
}

.xp-bar-track {
  height: 9px;
  border-radius: 999px;
  background: var(--xp-surface-2);
  overflow: hidden;
}

.xp-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--xp-brand);
  transition: width 220ms ease;
}

.xp-bar-pct {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--xp-text-3);
}

.xp-verify-list {
  list-style: none;
  margin: 0 !important;
  padding: 0 !important;
  display: grid;
  gap: 10px;
}

.xp-verify-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--xp-text-2);
  cursor: pointer;
}

.xp-verify-item input[type='checkbox'] {
  margin-top: 4px;
  width: 17px;
  height: 17px;
  flex-shrink: 0;
  accent-color: var(--xp-brand);
  cursor: pointer;
}

@media (max-width: 720px) {
  .xp-jump-row {
    grid-template-columns: repeat(3, 1fr);
  }

  .xp-attn-grid {
    grid-template-columns: 1fr;
  }

  .xp-seg-row.four {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .xp-lab-card {
    padding: 14px;
  }

  .xp-jump-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
