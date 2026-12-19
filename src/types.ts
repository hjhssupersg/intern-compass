export type Status = 'todo' | 'applied' | 'written' | 'interview' | 'offer' | 'closed'

export type InterviewStage = 'first' | 'second' | 'hr'

export const INTERVIEW_STAGES: InterviewStage[] = ['first', 'second', 'hr']

export const INTERVIEW_STAGE_LABELS: Record<InterviewStage, string> = {
  first: '一面',
  second: '二面',
  hr: 'HR面',
}

export const STATUS_ORDER: Status[] = ['todo', 'applied', 'written', 'interview', 'offer', 'closed']

export const STATUS_LABELS: Record<Status, string> = {
  todo: '待投递',
  applied: '已投递',
  written: '笔试',
  interview: '面试',
  offer: 'Offer',
  closed: '已结束',
}

export interface Job {
  id: string
  company: string
  title: string
  location?: string
  /** 本地日期 'YYYY-MM-DD'，不带时区 */
  deadline?: string
  techTags: string[]
  requirements: string
  rawJD: string
  status: Status
  interviewStage?: InterviewStage
  note?: string
  createdAt: string
  isSample?: boolean
}

export interface SkillState {
  mastered: string[]
}

export type GapPriority = 'high' | 'medium' | 'low'

/** 技能/差距页里某个技术对应的进行中岗位引用（派生数据，不写入 localStorage） */
export interface TagJobRef {
  id: string
  company: string
  title: string
  status: Status
}

/** 差距分析的一条排行项：某个未掌握标签在进行中岗位里出现的岗位数与具体岗位 */
export interface GapItem {
  tag: string
  jobCount: number
  priority: GapPriority
  jobs: TagJobRef[]
}

export type MatchTone = 'strong' | 'partial' | 'weak'

/** 单个岗位的技术要求与已掌握技能的重合情况（techTags 为空的岗位不产出此结构） */
export interface JobMatch {
  /** 去重后的技术要求数，恒 > 0 */
  total: number
  /** 已掌握的技术，按 JD 中的出现顺序 */
  matched: string[]
  /** 还差的技术，按 JD 中的出现顺序 */
  missing: string[]
  /** 0–100 的整数百分比 */
  ratio: number
  tone: MatchTone
}

/** 解析结果来源；dictionary 也可能是 AI 失败后的降级结果 */
export type ParserSource = 'ai' | 'dictionary'

/** JD 解析结果，未经用户确认不得直接入库 */
export interface ParsedJD {
  company?: string
  title?: string
  location?: string
  /** 本地日期 'YYYY-MM-DD' */
  deadline?: string
  techTags: string[]
  requirements: string
  source: ParserSource
}

export interface JDParser {
  parse(text: string): Promise<ParsedJD>
}

export type StorageError = 'unavailable' | 'quota' | 'corrupted'

export interface SaveResult {
  ok: boolean
  error?: StorageError
}