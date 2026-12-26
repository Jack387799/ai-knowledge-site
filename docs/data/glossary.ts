// Stable fragment IDs in kb/glossary.md. Search both languages from either entry.
export const glossary = [
  ['ai', 'AI（人工智能）'],
  ['aigc', 'AIGC（生成式 AI）'],
  ['llm', 'LLM（大语言模型）'],
  ['prompt', 'Prompt（提示词）'],
  ['token', 'Token'],
  ['context', 'Context Window（上下文窗口）'],
  ['multimodal', '多模态（Multimodal）'],
  ['reasoning', '推理模型（Reasoning）'],
  ['open-source', 'Open Source（开源模型）'],
  ['local', '本地部署（如 Ollama）'],
  ['hallucination', '幻觉（Hallucination）'],
  ['temperature', 'Temperature（温度）'],
  ['system-prompt', 'System Prompt（系统提示）'],
  ['zero-shot', 'Zero-shot（零样本）'],
  ['few-shot', 'Few-shot（少样本示例）'],
  ['cot', 'CoT（思维链）'],
  ['rag', 'RAG（检索增强生成）'],
  ['embedding', 'Embedding（向量嵌入）'],
  ['vector-db', 'Vector DB（向量数据库）'],
  ['fine-tuning', 'Fine-tuning（微调）'],
  ['vibe-coding', 'Vibe Coding（氛围编程）'],
  ['frontend', '前端（Frontend）'],
  ['backend', '后端（Backend）'],
  ['api', 'API / API Key'],
  ['git', 'Git / GitHub'],
  ['diff', 'Diff（代码差异）'],
  ['rules', 'AGENTS.md / Rules'],
  ['static', 'Static Site（静态网站）'],
  ['agent', 'Agent（智能体）'],
  ['multi-agent', 'Multi-Agent（多智能体）'],
  ['workflow', 'Workflow（工作流）'],
  ['tools', 'Tool Use / Function Calling'],
  ['mcp', 'MCP（模型上下文协议）'],
  ['skills', 'Agent Skills'],
  ['hooks', 'Hooks（钩子）'],
  ['sandbox', 'Sandbox（沙盒）']
].map(([id, text]) => ({ text, link: '/kb/glossary#term-' + id }))

export const normalize = (value: string) => value.toLowerCase().replace(/[\s·+、()（）/.-]/g, '')

export function findTerms(value: string) {
  const term = normalize(value)
  return term ? glossary.filter(item => normalize(item.text).includes(term)) : []
}
