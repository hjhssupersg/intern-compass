import { describe, expect, it } from 'vitest'
import type { Job, Status, TagJobRef } from '../types'
import { collectJobTags, computeGap } from './gap'

function makeJob(id: string, techTags: string[], status: Status = 'todo'): Job {
  return {
    id,
    company: `公司${id}`,
    title: '后端开发实习生',
    techTags,
    requirements: '',
    rawJD: '',
    status,
    createdAt: '2026-12-02T00:00:00.000Z',
  }
}

function refOf(job: Job): TagJobRef {
  return { id: job.id, company: job.company, title: job.title, status: job.status }
}

describe('collectJobTags', () => {
  it('按进行中岗位数降序，同值按标签名（忽略大小写）排序，并携带岗位引用', () => {
    const a = makeJob('a', ['Redis', 'Java'])
    const b = makeJob('b', ['Redis', 'Go'], 'applied')
    const c = makeJob('c', ['Redis'], 'written')
    expect(collectJobTags([a, b, c])).toEqual([
      { tag: 'Redis', activeCount: 3, activeJobs: [refOf(a), refOf(b), refOf(c)] },
      { tag: 'Go', activeCount: 1, activeJobs: [refOf(b)] },
      { tag: 'Java', activeCount: 1, activeJobs: [refOf(a)] },
    ])
  })

  it('同一岗位重复标签只计一个岗位、只出现一次岗位引用', () => {
    const a = makeJob('a', ['Java', 'Java', 'Java'])
    const counts = collectJobTags([a])
    expect(counts).toEqual([{ tag: 'Java', activeCount: 1, activeJobs: [refOf(a)] }])
    expect(counts[0].activeCount).toBe(counts[0].activeJobs.length)
  })

  it('只在已结束岗位出现的标签计数为 0、岗位引用为空并排在末尾', () => {
    const a = makeJob('a', ['Java'])
    const b = makeJob('b', ['Kubernetes', 'Java'], 'closed')
    expect(collectJobTags([a, b])).toEqual([
      { tag: 'Java', activeCount: 1, activeJobs: [refOf(a)] },
      { tag: 'Kubernetes', activeCount: 0, activeJobs: [] },
    ])
  })

  it('closed 岗位不进入 activeJobs，混合出现时只列进行中的岗位', () => {
    const closedFirst = makeJob('x', ['Redis'], 'closed')
    const activeA = makeJob('a', ['Redis'], 'interview')
    const closedMiddle = makeJob('y', ['Redis'], 'closed')
    const activeB = makeJob('b', ['Redis'], 'offer')
    const counts = collectJobTags([closedFirst, activeA, closedMiddle, activeB])
    expect(counts).toEqual([
      {
        tag: 'Redis',
        activeCount: 2,
        activeJobs: [refOf(activeA), refOf(activeB)],
      },
    ])
  })

  it('没有任何岗位时返回空数组', () => {
    expect(collectJobTags([])).toEqual([])
  })
})

describe('computeGap', () => {
  it('已结束岗位不计入，透传 activeJobs 到 jobs', () => {
    const a = makeJob('a', ['Redis', 'Docker'])
    const b = makeJob('b', ['Redis', 'Docker'], 'applied')
    const c = makeJob('c', ['Redis'], 'closed')
    expect(computeGap([a, b, c], [])).toEqual([
      { tag: 'Docker', jobCount: 2, priority: 'medium', jobs: [refOf(a), refOf(b)] },
      { tag: 'Redis', jobCount: 2, priority: 'medium', jobs: [refOf(a), refOf(b)] },
    ])
  })

  it('已掌握的标签不出现在结果里', () => {
    const a = makeJob('a', ['Redis', 'Kafka'])
    const b = makeJob('b', ['Redis'])
    expect(computeGap([a, b], ['Redis'])).toEqual([
      { tag: 'Kafka', jobCount: 1, priority: 'low', jobs: [refOf(a)] },
    ])
  })

  it('优先级阈值：3 个及以上 high、2 个 medium、1 个 low', () => {
    const jobs = [
      makeJob('a', ['Redis']),
      makeJob('b', ['Redis']),
      makeJob('c', ['Redis']),
      makeJob('d', ['Docker']),
      makeJob('e', ['Docker']),
      makeJob('f', ['Kafka']),
    ]
    const gap = computeGap(jobs, [])
    expect(gap.map((item) => item.priority)).toEqual(['high', 'medium', 'low'])
    expect(gap.map((item) => item.jobCount)).toEqual([3, 2, 1])
    expect(gap.map((item) => item.jobs.map((job) => job.id))).toEqual([
      ['a', 'b', 'c'],
      ['d', 'e'],
      ['f'],
    ])
  })

  it('未勾选任何技能时，进行中岗位的全部标签都视为待补', () => {
    const a = makeJob('a', ['Java', 'MySQL'])
    const b = makeJob('b', ['Java'], 'interview')
    expect(computeGap([a, b], [])).toEqual([
      { tag: 'Java', jobCount: 2, priority: 'medium', jobs: [refOf(a), refOf(b)] },
      { tag: 'MySQL', jobCount: 1, priority: 'low', jobs: [refOf(a)] },
    ])
  })

  it('全部掌握或没有岗位时返回空数组', () => {
    const jobs = [makeJob('a', ['Java'])]
    expect(computeGap(jobs, ['Java'])).toEqual([])
    expect(computeGap([], ['Java'])).toEqual([])
  })

  it('只在已结束岗位出现的标签不计入差距（按 §8 只统计进行中岗位）', () => {
    const a = makeJob('a', ['Java'])
    const b = makeJob('b', ['Swift'], 'closed')
    expect(computeGap([a, b], [])).toEqual([
      { tag: 'Java', jobCount: 1, priority: 'low', jobs: [refOf(a)] },
    ])
  })
})

describe('纯函数约定', () => {
  it('不修改传入的岗位数组与技能列表，多次调用结果一致', () => {
    const jobs = [makeJob('a', ['Redis', 'Redis']), makeJob('b', ['Redis'], 'closed')]
    const mastered = ['Docker']
    const jobsSnapshot = JSON.parse(JSON.stringify(jobs)) as Job[]
    const firstTags = collectJobTags(jobs)
    const firstGap = computeGap(jobs, mastered)
    expect(collectJobTags(jobs)).toEqual(firstTags)
    expect(computeGap(jobs, mastered)).toEqual(firstGap)
    expect(jobs).toEqual(jobsSnapshot)
    expect(jobs.map((job) => job.id)).toEqual(['a', 'b'])
    expect(mastered).toEqual(['Docker'])
  })
})
