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
  it('只删示例岗位与示例带入的标签，保留用户数据', () => {
    const sample = createSampleJobs('2026-11-24')
    const userJob = { ...sample[0], id: 'user-1', isSample: false, company: '用户公司' }
    const jobs = [...sample, userJob]
    const skills = { mastered: ['Java', 'Go', 'React'] }
    const next = removeSamples(jobs, skills)
    expect(next.jobs).toEqual([userJob])
    expect(next.skills).toEqual({ mastered: ['Go'] })
  })
})

describe('addSamples', () => {
  function userJob() {
    const sample = createSampleJobs('2026-11-24')[0]
    return { ...sample, id: 'user-1', isSample: false, company: '星辰科技' }
  }

  it('没有示例时补齐 6 个示例岗位，用户岗位仍在前', () => {
    const next = addSamples([userJob()], { mastered: ['Go'] })
    expect(next.jobs).toHaveLength(7)
    expect(next.jobs[0].id).toBe('user-1')
    expect(next.jobs.filter((job) => job.isSample)).toHaveLength(6)
    expect(next.skills.mastered).toEqual(['Go', ...SAMPLE_SKILLS.mastered])
  })

  it('已存在的示例不重复添加，只补缺失的', () => {
    const sample = createSampleJobs()
    const next = addSamples([sample[0], userJob()], { mastered: [] })
    expect(next.jobs.filter((job) => job.isSample)).toHaveLength(6)
    expect(new Set(next.jobs.map((job) => job.id)).size).toBe(7)
  })

  it('重复点击不产生重复数据，用户岗位与已勾选技能原样保留', () => {
    const first = addSamples([userJob()], { mastered: ['Go', 'Java'] })
    const second = addSamples(first.jobs, first.skills)
    expect(second.jobs).toEqual(first.jobs)
    expect(second.skills).toEqual(first.skills)
    expect(second.jobs[0].company).toBe('星辰科技')
  })

  it('示例截止日按今天重算，撤销后再添加不带回过期日期', () => {
    const stale = createSampleJobs('2020-01-01')
    const cleared = removeSamples(stale, SAMPLE_SKILLS)
    const next = addSamples(cleared.jobs, cleared.skills)
    expect(next.jobs[0].deadline).toBe(addDays(todayLocal(), 2))
  })
})