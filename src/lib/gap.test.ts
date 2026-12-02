import { describe, expect, it } from 'vitest'
import type { Job, Status } from '../types'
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

describe('collectJobTags', () => {
  it('按进行中岗位数降序，同值按标签名（忽略大小写）排序', () => {
    const jobs = [
      makeJob('a', ['Redis', 'Java']),
      makeJob('b', ['Redis', 'Go'], 'applied'),
      makeJob('c', ['Redis'], 'written'),
    ]
    expect(collectJobTags(jobs)).toEqual([
      { tag: 'Redis', activeCount: 3 },
      { tag: 'Go', activeCount: 1 },
      { tag: 'Java', activeCount: 1 },
    ])
  })

  it('同一岗位重复标签只计一个岗位', () => {
    expect(collectJobTags([makeJob('a', ['Java', 'Java', 'Java'])])).toEqual([
      { tag: 'Java', activeCount: 1 },
    ])
  })

  it('只在已结束岗位出现的标签计数为 0 并排在末尾', () => {
    const jobs = [makeJob('a', ['Java']), makeJob('b', ['Kubernetes', 'Java'], 'closed')]
    expect(collectJobTags(jobs)).toEqual([
      { tag: 'Java', activeCount: 1 },
      { tag: 'Kubernetes', activeCount: 0 },
    ])
  })

  it('没有任何岗位时返回空数组', () => {
    expect(collectJobTags([])).toEqual([])
  })
})

describe('computeGap', () => {
  it('已结束岗位不计入，只返回进行中岗位的高频未掌握标签', () => {
    const jobs = [
      makeJob('a', ['Redis', 'Docker']),
      makeJob('b', ['Redis', 'Docker'], 'applied'),
      makeJob('c', ['Redis'], 'closed'),
    ]
    expect(computeGap(jobs, [])).toEqual([
      { tag: 'Docker', jobCount: 2, priority: 'medium' },
      { tag: 'Redis', jobCount: 2, priority: 'medium' },
    ])
  })

  it('已掌握的标签不出现在结果里', () => {
    const jobs = [makeJob('a', ['Redis', 'Kafka']), makeJob('b', ['Redis'])]
    expect(computeGap(jobs, ['Redis'])).toEqual([{ tag: 'Kafka', jobCount: 1, priority: 'low' }])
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
  })

  it('未勾选任何技能时，进行中岗位的全部标签都视为待补', () => {
    const jobs = [makeJob('a', ['Java', 'MySQL']), makeJob('b', ['Java'], 'interview')]
    expect(computeGap(jobs, [])).toEqual([
      { tag: 'Java', jobCount: 2, priority: 'medium' },
      { tag: 'MySQL', jobCount: 1, priority: 'low' },
    ])
  })

  it('全部掌握或没有岗位时返回空数组', () => {
    const jobs = [makeJob('a', ['Java'])]
    expect(computeGap(jobs, ['Java'])).toEqual([])
    expect(computeGap([], ['Java'])).toEqual([])
  })

  it('只在已结束岗位出现的标签不计入差距（按 §8 只统计进行中岗位）', () => {
    const jobs = [makeJob('a', ['Java']), makeJob('b', ['Swift'], 'closed')]
    expect(computeGap(jobs, [])).toEqual([{ tag: 'Java', jobCount: 1, priority: 'low' }])
  })
})

describe('纯函数约定', () => {
  it('不修改传入的岗位数组与技能列表', () => {
    const jobs = [makeJob('a', ['Redis', 'Redis']), makeJob('b', ['Redis'], 'closed')]
    const mastered = ['Docker']
    const jobsSnapshot = JSON.parse(JSON.stringify(jobs)) as Job[]
    collectJobTags(jobs)
    computeGap(jobs, mastered)
    expect(jobs).toEqual(jobsSnapshot)
    expect(mastered).toEqual(['Docker'])
  })
})
