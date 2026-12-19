import type { GapItem, GapPriority, Job, TagJobRef } from '../types'

export interface TagCount {
  tag: string
  /** 出现该标签的进行中岗位数；只在已结束岗位里出现时为 0 */
  activeCount: number
  /** 出现该标签的去重后的进行中岗位引用，按 jobs 输入顺序；closed 岗位不计入 */
  activeJobs: TagJobRef[]
}

function compareTag(a: string, b: string): number {
  const left = a.toLowerCase()
  const right = b.toLowerCase()
  if (left !== right) return left < right ? -1 : 1
  return a < b ? -1 : a > b ? 1 : 0
}

/** 岗位技术标签并集（含已结束岗位独有的标签），按进行中岗位数降序、同值按标签名排序 */
export function collectJobTags(jobs: Job[]): TagCount[] {
  const activeJobsByTag = new Map<string, TagJobRef[]>()
  for (const job of jobs) {
    const tags = new Set(job.techTags)
    const active = job.status !== 'closed'
    const ref: TagJobRef = {
      id: job.id,
      company: job.company,
      title: job.title,
      status: job.status,
    }
    for (const tag of tags) {
      const list = activeJobsByTag.get(tag)
      if (!active) {
        if (!list) activeJobsByTag.set(tag, [])
        continue
      }
      if (!list) activeJobsByTag.set(tag, [ref])
      else if (!list.some((item) => item.id === job.id)) list.push(ref)
    }
  }
  return [...activeJobsByTag]
    .map(([tag, activeJobs]) => ({ tag, activeCount: activeJobs.length, activeJobs }))
    .sort((a, b) => b.activeCount - a.activeCount || compareTag(a.tag, b.tag))
}

function priorityOf(jobCount: number): GapPriority {
  if (jobCount >= 3) return 'high'
  if (jobCount === 2) return 'medium'
  return 'low'
}

/** 只统计进行中岗位、只返回未掌握的标签（DESIGN §8） */
export function computeGap(jobs: Job[], mastered: string[]): GapItem[] {
  const done = new Set(mastered)
  return collectJobTags(jobs)
    .filter((item) => item.activeCount > 0 && !done.has(item.tag))
    .map((item) => ({
      tag: item.tag,
      jobCount: item.activeCount,
      priority: priorityOf(item.activeCount),
      jobs: item.activeJobs,
    }))
}
