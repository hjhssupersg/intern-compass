import type { Job, Status } from '../types'

export function moveJobStatus(jobs: Job[], jobId: string, status: Status): Job[] {
  return jobs.map((job) => (job.id === jobId ? { ...job, status } : job))
}

// 示例岗位只能走"撤销示例"整体移除，不允许单删
export function removeJob(jobs: Job[], jobId: string): Job[] {
  const target = jobs.find((job) => job.id === jobId)
  if (!target || target.isSample) return jobs
  return jobs.filter((job) => job.id !== jobId)
}