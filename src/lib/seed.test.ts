import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STATUS_ORDER } from '../types'
import { addDays, todayLocal } from './date'
import { addSamples, createSampleJobs, ensureSeed, removeSamples, SAMPLE_SKILLS } from './seed'
import { hasSeeded, loadJobs, saveJobs, saveSkills, STORAGE_KEYS } from './storage'

function createStorageStub() {
  const map = new Map<string, string>()
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, String(value))
    },
    removeItem: (key: string) => {
      map.delete(key)
    },
    clear: () => map.clear(),
    key: (index: number) => [...map.keys()][index] ?? null,
    get length() {
      return map.size
    },
  }
}

let stub: ReturnType<typeof createStorageStub>

beforeEach(() => {
  stub = createStorageStub()
  vi.stubGlobal('localStorage', stub)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('createSampleJobs', () => {
  it('6 条示例覆盖全部状态且都带 isSample', () => {
    const jobs = createSampleJobs('2026-11-24')
    expect(jobs).toHaveLength(6)
    expect(jobs.every((job) => job.isSample)).toBe(true)
    expect(jobs.map((job) => job.status).sort()).toEqual([...STATUS_ORDER].sort())
    expect(new Set(jobs.map((job) => job.id)).size).toBe(6)
  })

  it('截止日相对传入日期生成', () => {
    const jobs = createSampleJobs('2026-11-24')
    expect(jobs[0].deadline).toBe(addDays('2026-11-24', 2))
    expect(jobs[5].deadline).toBe(addDays('2026-11-24', -1))
    expect(jobs[4].deadline).toBeUndefined()
  })
})

describe('ensureSeed', () => {
  it('首次打开载入示例并写 seeded 标记', () => {
    const result = ensureSeed()
    expect(result.didSeed).toBe(true)
    expect(result.saveError).toBeUndefined()
    expect(result.jobs).toHaveLength(6)
    expect(result.skills).toEqual(SAMPLE_SKILLS)
    expect(hasSeeded()).toBe(true)
    expect(loadJobs()).toHaveLength(6)
  })

  it('已标记时不再重塞，原样返回存储数据', () => {
    ensureSeed()
    const second = ensureSeed()
    expect(second.didSeed).toBe(false)
    expect(second.jobs).toHaveLength(6)
  })

  it('清空示例后刷新不再重塞', () => {
    ensureSeed()
    saveJobs([])
    saveSkills({ mastered: [] })
    const result = ensureSeed()
    expect(result.didSeed).toBe(false)
    expect(result.jobs).toEqual([])
    expect(result.skills).toEqual({ mastered: [] })
  })

  it('保存失败时不写标记，内存仍返回示例', () => {
    stub.setItem = () => {
      throw new DOMException('quota', 'QuotaExceededError')
    }
    const result = ensureSeed()
    expect(result.didSeed).toBe(true)
    expect(result.saveError).toBe('quota')
    expect(result.jobs).toHaveLength(6)
    expect(hasSeeded()).toBe(false)
    expect(stub.map.has(STORAGE_KEYS.jobs)).toBe(false)
  })
})

describe('removeSamples', () => {
  it('只删示例岗位，用户岗位原样保留', () => {
    const sample = createSampleJobs('2026-11-24')
    const userJob = { ...sample[0], id: 'user-1', isSample: false, company: '用户公司' }
    expect(removeSamples([...sample, userJob])).toEqual([userJob])
  })
})

describe('addSamples', () => {
  function userJob() {
    const sample = createSampleJobs('2026-11-24')[0]
    return { ...sample, id: 'user-1', isSample: false, company: '星辰科技' }
  }

  it('没有示例时补齐 6 个示例岗位，用户岗位仍在前', () => {
    const next = addSamples([userJob()])
    expect(next).toHaveLength(7)
    expect(next[0].id).toBe('user-1')
    expect(next.filter((job) => job.isSample)).toHaveLength(6)
  })

  it('已存在的示例不重复添加，只补缺失的', () => {
    const sample = createSampleJobs()
    const next = addSamples([sample[0], userJob()])
    expect(next.filter((job) => job.isSample)).toHaveLength(6)
    expect(new Set(next.map((job) => job.id)).size).toBe(7)
  })

  it('重复点击不产生重复数据，用户岗位原样保留', () => {
    const first = addSamples([userJob()])
    const second = addSamples(first)
    expect(second).toEqual(first)
    expect(second[0].company).toBe('星辰科技')
  })

  it('示例截止日按今天重算，撤销后再添加不带回过期日期', () => {
    const stale = createSampleJobs('2020-01-01')
    const next = addSamples(removeSamples(stale))
    expect(next[0].deadline).toBe(addDays(todayLocal(), 2))
  })
})