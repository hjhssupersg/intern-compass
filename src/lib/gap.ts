import type { GapItem, GapPriority, Job } from '../types'

export interface TagCount {
  tag: string
  /** 出现该标签的进行中岗位数；只在已结束岗位里出现时为 0 */
  activeCount: number
}

function compareTag(a: string, b: string): number {
  const left = a.toLowerCase()
  const right = b.toLowerCase()
  if (left !== right) return left < right ? -1 : 1
  return a < b ? -1 : a > b ? 1 : 0
}

/** 岗位技术标签并集（含已结束岗位独有的标签），按进行中岗位数降序、同值按标签名排序 */
export function collectJobTags(jobs: Job[]): TagCount[] {
  const counts = new Map<string, number>()
  for (const job of jobs) {
    const tags = new Set(job.techTags)
    const step = job.status === 'closed' ? 0 : 1
    for (const tag of tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + step)
    }
    if (step === 0) {
      for (const tag of tags) {
        if (!counts.has(tag)) counts.set(tag, 0)
      }
    }
  }
  return [...counts]
    .map(([tag, activeCount]) => ({ tag, activeCount }))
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
    .map((item) => ({ tag: item.tag, jobCount: item.activeCount, priority: priorityOf(item.activeCount) }))
}
