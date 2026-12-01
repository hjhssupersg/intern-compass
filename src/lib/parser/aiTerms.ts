import type { TechTerm } from './dictionary'

/**
 * 数据与 AI 方向的标签，含大模型生态（LLM / Agent / RAG / MCP / 向量数据库 等）。
 * 单独成文件，避免词典文件超过 200 行；顺序不影响匹配结果（按文本出现位置排序）。
 */
export const AI_TERMS: TechTerm[] = [
  { name: 'Hadoop', aliases: ['hadoop'], category: '数据与AI' },
  { name: 'Spark', aliases: ['spark'], category: '数据与AI' },
  { name: 'Flink', aliases: ['flink'], category: '数据与AI' },
  { name: 'Hive', aliases: ['hive'], category: '数据与AI' },
  { name: 'pandas', aliases: ['pandas'], category: '数据与AI' },
  { name: 'NumPy', aliases: ['numpy'], category: '数据与AI' },
  { name: 'PyTorch', aliases: ['pytorch'], category: '数据与AI' },
  { name: 'TensorFlow', aliases: ['tensorflow'], category: '数据与AI' },
  { name: '机器学习', aliases: ['机器学习'], category: '数据与AI' },
  { name: '深度学习', aliases: ['深度学习'], category: '数据与AI' },
  { name: 'NLP', aliases: ['nlp', '自然语言处理'], category: '数据与AI' },
  { name: 'LLM', aliases: ['llm', '大模型', '大语言模型', 'chatgpt'], category: '数据与AI' },
  { name: 'Prompt 工程', aliases: ['prompt 工程', 'prompt engineering', 'prompt', '提示词工程', '提示词'], category: '数据与AI' },
  { name: 'Agent', aliases: ['agent', '智能体', 'multi-agent'], category: '数据与AI' },
  { name: 'RAG', aliases: ['rag', '检索增强生成', '检索增强'], category: '数据与AI' },
  { name: '向量数据库', aliases: ['向量数据库', 'vector database', '向量检索', 'milvus', 'faiss'], category: '数据与AI' },
  { name: 'LangChain', aliases: ['langchain'], category: '数据与AI' },
  { name: 'Dify', aliases: ['dify'], category: '数据与AI' },
  { name: 'MCP', aliases: ['mcp', 'model context protocol'], category: '数据与AI' },
  { name: '模型微调', aliases: ['微调', 'fine-tune', 'finetune', 'sft', 'lora'], category: '数据与AI' },
]
