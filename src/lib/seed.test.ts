import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STATUS_ORDER } from '../types'
import { addDays } from './date'
import { collectSamples, createSampleJobs, ensureSeed, removeSamples, SAMPLE_SKILLS, undoRemoveSamples } from './seed'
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

describe('collectSamples', () => {
  it('只收集示例岗位与示例带入的技能标签', () => {
    const sample = createSampleJobs('2026-11-24')
    const userJob = { ...sample[0], id: 'user-1', isSample: false, company: '用户公司' }
    const removed = collectSamples([...sample, userJob], { mastered: ['Java', 'Go', 'React', 'Kubernetes'] })
    expect(removed.jobs.map((job) => job.id)).toEqual(sample.map((job) => job.id))
    expect(removed.skills).toEqual(['Java', 'React'])
  })
})

describe('undoRemoveSamples', () => {
  function scenario() {
    const sample = createSampleJobs('2026-11-24')
    const beforeClear = [...sample, { ...sample[0], id: 'user-1', isSample: false, company: '腾讯' }]
    const removed = collectSamples(beforeClear, SAMPLE_SKILLS)
    const cleared = removeSamples(beforeClear, SAMPLE_SKILLS)
    const pasted = { ...sample[0], id: 'user-2', isSample: false, company: '星辰科技' }
    return { sample, cleared, removed, currentJobs: [pasted, ...cleared.jobs], currentSkills: { mastered: ['Go', 'Kubernetes'] } }
  }

  it('撤销把示例合并回来，且保留清空期间新增的岗位', () => {
    const { sample, removed, currentJobs, currentSkills } = scenario()
    const next = undoRemoveSamples(currentJobs, currentSkills, removed)
    expect(next.jobs.map((job) => job.id)).toEqual(['user-2', 'user-1', ...sample.map((job) => job.id)])
    expect(next.jobs.filter((job) => job.isSample)).toHaveLength(6)
  })

  it('示例技能合并回来，与用户新勾选的共存且不重复', () => {
    const { removed, currentJobs, currentSkills } = scenario()
    const next = undoRemoveSamples(currentJobs, currentSkills, removed)
    expect(next.skills.mastered).toEqual(['Go', 'Kubernetes', 'Java', 'MySQL', 'React'])
    const again = undoRemoveSamples(next.jobs, next.skills, removed)
    expect(again.skills.mastered).toEqual(['Go', 'Kubernetes', 'Java', 'MySQL', 'React'])
  })

  it('不修改传入的数组与状态对象', () => {
    const { removed, currentJobs, currentSkills } = scenario()
    const jobsSnapshot = JSON.parse(JSON.stringify(currentJobs))
    const skillsSnapshot = JSON.parse(JSON.stringify(currentSkills))
    undoRemoveSamples(currentJobs, currentSkills, removed)
    expect(currentJobs).toEqual(jobsSnapshot)
    expect(currentSkills).toEqual(skillsSnapshot)
    expect(removed.jobs).toHaveLength(6)
  })
})