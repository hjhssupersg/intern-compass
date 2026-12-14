import { describe, expect, it } from 'vitest'
import type { Job, Status } from '../types'
import { addDays } from './date'
import { collectUpcoming, countdownText } from './upcoming'

const TODAY = '2026-12-02'

function makeJob(id: string, overrides: Partial<Job> = {}): Job {
  return {
    id,
    company: `公司${id}`,
    title: '后端开发实习生',
    techTags: [],
    requirements: '',
    rawJD: '',
    status: 'todo' as Status,
    createdAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

function upcomingIds(jobs: Job[], windowDays?: number): string[] {
  return collectUpcoming(jobs, TODAY, windowDays).map((item) => item.job.id)
}

describe('collectUpcoming', () => {
  it('只收 7 天内截止的进行中岗位', () => {
    const jobs = [
      makeJob('in-7', { deadline: addDays(TODAY, 7) }),
      makeJob('out-8', { deadline: addDays(TODAY, 8) }),
      makeJob('in-1', { deadline: addDays(TODAY, 1) }),
    ]
    expect(upcomingIds(jobs)).toEqual(['in-1', 'in-7'])
  })

  it('已过期也要收，且排在最前', () => {
    const jobs = [
      makeJob('soon', { deadline: addDays(TODAY, 2) }),
      makeJob('late', { deadline: addDays(TODAY, -5) }),
      makeJob('older', { deadline: addDays(TODAY, -1) }),
    ]
    expect(upcomingIds(jobs)).toEqual(['late', 'older', 'soon'])
  })

  it('排除已结束岗位，即使已过期', () => {
    const jobs = [
      makeJob('closed-expired', { deadline: addDays(TODAY, -3), status: 'closed' }),
      makeJob('closed-future', { deadline: addDays(TODAY, 1), status: 'closed' }),
      makeJob('active', { deadline: addDays(TODAY, 1) }),
    ]
    expect(upcomingIds(jobs)).toEqual(['active'])
  })

  it('排除没有截止日的岗位', () => {
    expect(upcomingIds([makeJob('no-deadline', { deadline: undefined })])).toEqual([])
  })

  it('Offer 等其余状态都算进行中', () => {
    const jobs = (['applied', 'written', 'interview', 'offer'] as Status[]).map((status, index) =>
      makeJob(status, { deadline: addDays(TODAY, index + 1), status }),
    )
    expect(upcomingIds(jobs)).toEqual(['applied', 'written', 'interview', 'offer'])
  })

  it('今天截止（days 为 0）在窗口内', () => {
    expect(upcomingIds([makeJob('today', { deadline: TODAY })])).toEqual(['today'])
  })

  it('同一天截止的按公司与岗位名排序（忽略大小写）', () => {
    const deadline = addDays(TODAY, 3)
    const jobs = [
      makeJob('z', { company: '字节跳动', deadline }),
      makeJob('a', { company: '蚂蚁集团', deadline }),
      makeJob('b', { company: 'Acme', deadline }),
    ]
    expect(upcomingIds(jobs)).toEqual(['b', 'z', 'a'])
  })

  it('窗口天数可注入，用于测试其他时间范围', () => {
    const jobs = [
      makeJob('in-3', { deadline: addDays(TODAY, 3) }),
      makeJob('in-5', { deadline: addDays(TODAY, 5) }),
    ]
    expect(upcomingIds(jobs, 4)).toEqual(['in-3'])
  })

  it('空岗位与无岗位返回空数组，且不修改入参', () => {
    expect(collectUpcoming([], TODAY)).toEqual([])
    const jobs = [
      makeJob('b', { deadline: addDays(TODAY, 5) }),
      makeJob('a', { deadline: addDays(TODAY, 1) }),
    ]
    const snapshot = [...jobs]
    collectUpcoming(jobs, TODAY)
    expect(jobs).toEqual(snapshot)
  })
})

describe('countdownText', () => {
  it('过期、今天、未来三种说法', () => {
    expect(countdownText(-2)).toBe('已过期 2 天')
    expect(countdownText(0)).toBe('今天截止')
    expect(countdownText(6)).toBe('6 天后截止')
  })
})
