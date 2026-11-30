import type { Job, ParsedJD } from '../types'

function newJobId(): string {
  return `job-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 解析结果经用户确认后才会走到这里，新岗位一律先进"待投递"列 */
export function createJobFromParsed(parsed: ParsedJD, rawJD: string): Job {
  return {
    id: newJobId(),
    company: parsed.company ?? '',
    title: parsed.title ?? '',
    location: parsed.location,
    deadline: parsed.deadline,
    techTags: [...parsed.techTags],
    requirements: parsed.requirements,
    rawJD,
    status: 'todo',
    createdAt: new Date().toISOString(),
  }
}

function keyPart(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '')
}

/** "公司 + 岗位" 视为同一岗位，用于添加前提示重复 */
export function findDuplicateJob(jobs: Job[], company: string, title: string): Job | undefined {
  return jobs.find(
    (job) => keyPart(job.company) === keyPart(company) && keyPart(job.title) === keyPart(title),
  )
}
