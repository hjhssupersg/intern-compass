import { describe, expect, it } from 'vitest'
import type { Job, ParsedJD } from '../types'
import { createJobFromParsed, findDuplicateJob } from './job'

const PARSED: ParsedJD = {
  company: '字节跳动',
  title: '后端开发实习生',
  location: '北京',
  deadline: '2026-12-31',
  techTags: ['Java', 'Redis'],
  requirements: '熟悉 Java 与 Redis',
  source: 'dictionary',
}

function makeJob(overrides: Partial<Job> = {}): Job {
  return {
    id: 'j1',
    company: '字节跳动',
    title: '后端开发实习生',
    techTags: [],
    requirements: '',
    rawJD: '',
    status: 'todo',
    createdAt: '2026-11-30',
    ...overrides,
  }
}

describe('createJobFromParsed', () => {
  it('新岗位进待投递列且不是示例数据', () => {
    const job = createJobFromParsed(PARSED, '原文')
    expect(job.status).toBe('todo')
    expect(job.isSample).toBeUndefined()
    expect(job.rawJD).toBe('原文')
    expect(job.deadline).toBe('2026-12-31')
  })

  it('缺公司或岗位时落成空串，类型仍完整', () => {
    const job = createJobFromParsed({ techTags: [], requirements: '', source: 'dictionary' }, '原文')
    expect(job.company).toBe('')
    expect(job.title).toBe('')
    expect(job.location).toBeUndefined()
    expect(job.createdAt.length).toBeGreaterThan(0)
  })

  it('标签数组是副本，改动不影响解析结果', () => {
    const job = createJobFromParsed(PARSED, '原文')
    job.techTags.push('Go')
    expect(PARSED.techTags).toEqual(['Java', 'Redis'])
  })

  it('每次生成不同 id', () => {
    expect(createJobFromParsed(PARSED, 'a').id).not.toBe(createJobFromParsed(PARSED, 'b').id)
  })
})

describe('findDuplicateJob', () => {
  const jobs = [makeJob()]

  it('公司+岗位相同即视为重复，忽略大小写与空格', () => {
    expect(findDuplicateJob(jobs, ' 字节跳动 ', '后端开发 实习生')).toBe(jobs[0])
  })

  it('岗位名不同则不算重复', () => {
    expect(findDuplicateJob(jobs, '字节跳动', '前端开发实习生')).toBeUndefined()
  })

  it('空看板不报错', () => {
    expect(findDuplicateJob([], '字节跳动', '后端开发实习生')).toBeUndefined()
  })
})
