import { daysUntil, todayLocal } from './date'
import type { Job } from '../types'

/** "本周要处理"的时间窗（天） */
export const UPCOMING_WINDOW_DAYS = 7

/** 提醒条里的一条：岗位 + 距截止天数（负数为已过期） */
export interface UpcomingItem {
  job: Job
  days: number
}

function sortLabel(job: Job): string {
  return `${job.company} ${job.title}`.toLowerCase()
}

/**
 * 进行中岗位里 N 天内截止（含已过期）的那些，最急的排最前。
 * 已过期要留着提醒：投递过了截止日仍然需要用户决定是补投还是关掉。
 */
export function collectUpcoming(
  jobs: Job[],
  today: string = todayLocal(),
  windowDays: number = UPCOMING_WINDOW_DAYS,
): UpcomingItem[] {
  const items: UpcomingItem[] = []
  for (const job of jobs) {
    if (job.status === 'closed' || !job.deadline) continue
    const days = daysUntil(job.deadline, today)
    if (days <= windowDays) items.push({ job, days })
  }
  // 同一天截止的按"公司 岗位"排序，忽略大小写以免依赖运行环境 ICU
  return items.sort(
    (a, b) =>
      a.days - b.days || (sortLabel(a.job) < sortLabel(b.job) ? -1 : sortLabel(a.job) > sortLabel(b.job) ? 1 : 0),
  )
}

/** 剩余天数的中文说法，提醒条与详情弹窗共用一套文案 */
export function countdownText(days: number): string {
  if (days < 0) return `已过期 ${-days} 天`
  if (days === 0) return '今天截止'
  return `${days} 天后截止`
}
