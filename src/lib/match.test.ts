import { describe, expect, it } from 'vitest'
import type { Job, Status } from '../types'
import {
  MATCH_PARTIAL_AT,
  MATCH_STRONG_AT,
  NO_MASTERED_HINT,
  NO_TAGS_HINT,
  computeJobMatch,
  computeMatches,
  matchReason,
} from './match'

function makeJob(id: string, techTags: string[], status: Status = 'todo'): Job {
  return {
    id,
    company: `公司${id}`,
    title: '后端开发实习生',
    techTags,
    requirements: '',
    rawJD: '',
    status,
    createdAt: '2026-12-14T00:00:00.000Z',
  }
}

/** 造 total 项技术要求，其中前 matchedCount 项已掌握 */
function tagsOf(total: number): string[] {
  return Array.from({ length: total }, (_, index) => `T${index}`)
}

function masteredOf(matchedCount: number): string[] {
  return Array.from({ length: matchedCount }, (_, index) => `T${index}`)
}

describe('computeJobMatch', () => {
  it('全部命中时 ratio 为 100、无缺口', () => {
    const match = computeJobMatch(makeJob('a', ['Java', 'MySQL']), ['Java', 'MySQL'])
    expect(match).toEqual({
      total: 2,
      matched: ['Java', 'MySQL'],
      missing: [],
      ratio: 100,
      tone: 'strong',
    })
  })

  it('部分命中时按 JD 出现顺序拆出 matched 与 missing', () => {
    const match = computeJobMatch(makeJob('a', ['Redis', 'Java', 'Docker', 'Go', 'React']), ['Java', 'Go'])
    expect(match?.matched).toEqual(['Java', 'Go'])
    expect(match?.missing).toEqual(['Redis', 'Docker', 'React'])
    expect(match?.ratio).toBe(40)
    expect(match?.tone).toBe('partial')
  })

  it('一个都没命中时 ratio 为 0 且判为 weak', () => {
    const match = computeJobMatch(makeJob('a', ['Java', 'MySQL']), ['Vue'])
    expect(match).toMatchObject({ ratio: 0, tone: 'weak', matched: [] })
  })

  it('没有技术标签的岗位返回 null，不用 0% 冒充', () => {
    expect(computeJobMatch(makeJob('a', []), ['Java'])).toBeNull()
  })

  it('标签全是空白字符同样视为无技术要求', () => {
    expect(computeJobMatch(makeJob('a', ['', '   ']), ['Java'])).toBeNull()
  })

  it('同一岗位重复标签只算一项（大小写不同也算重复）', () => {
    const match = computeJobMatch(makeJob('a', ['Java', 'Java', 'java', 'MySQL']), ['Java'])
    expect(match?.total).toBe(2)
    expect(match?.ratio).toBe(50)
  })

  it('技能名忽略大小写与首尾空白', () => {
    const match = computeJobMatch(makeJob('a', ['Redis']), [' redis ', 'MYSQL'])
    expect(match?.matched).toEqual(['Redis'])
    expect(match?.missing).toEqual([])
  })

  it('已结束岗位照常计算匹配度（是否显示由界面决定）', () => {
    const match = computeJobMatch(makeJob('a', ['Java', 'MySQL'], 'closed'), ['Java'])
    expect(match?.ratio).toBe(50)
  })

  it('阈值边界：≥70 为 strong、40–69 为 partial、<40 为 weak', () => {
    expect(computeJobMatch(makeJob('a', tagsOf(10)), masteredOf(7))?.tone).toBe('strong')
    expect(computeJobMatch(makeJob('a', tagsOf(7)), masteredOf(5))?.tone).toBe('strong')
    expect(computeJobMatch(makeJob('a', tagsOf(10)), masteredOf(6))?.tone).toBe('partial')
    expect(computeJobMatch(makeJob('a', tagsOf(10)), masteredOf(4))?.tone).toBe('partial')
    expect(computeJobMatch(makeJob('a', tagsOf(10)), masteredOf(3))?.tone).toBe('weak')
    expect(MATCH_STRONG_AT).toBe(70)
    expect(MATCH_PARTIAL_AT).toBe(40)
  })

  it('四舍五入到整数百分比', () => {
    expect(computeJobMatch(makeJob('a', tagsOf(3)), masteredOf(2))?.ratio).toBe(67)
    expect(computeJobMatch(makeJob('a', tagsOf(3)), masteredOf(1))?.ratio).toBe(33)
    expect(computeJobMatch(makeJob('a', tagsOf(7)), masteredOf(5))?.ratio).toBe(71)
  })
})

describe('computeMatches', () => {
  it('按岗位 id 建索引，算不出的岗位不进表', () => {
    const map = computeMatches(
      [makeJob('a', ['Java']), makeJob('b', []), makeJob('c', ['Go', 'Redis'])],
      ['Java', 'Go'],
    )
    expect([...map.keys()]).toEqual(['a', 'c'])
    expect(map.get('a')?.ratio).toBe(100)
    expect(map.get('c')?.ratio).toBe(50)
    expect(map.get('b')).toBeUndefined()
  })

  it('技能列表变化后重新计算，结果随之变化', () => {
    const jobs = [makeJob('a', ['Java', 'MySQL', 'Redis'])]
    expect(computeMatches(jobs, ['Java']).get('a')?.ratio).toBe(33)
    expect(computeMatches(jobs, ['Java', 'MySQL', 'Redis']).get('a')?.ratio).toBe(100)
  })
})

describe('matchReason', () => {
  it('一个技能都没勾时优先提示去勾选，而不是报 0%', () => {
    expect(matchReason(computeJobMatch(makeJob('a', ['Java']), []), 0)).toBe(NO_MASTERED_HINT)
    expect(matchReason(null, 0)).toBe(NO_MASTERED_HINT)
  })

  it('岗位没有技术要求时给出可见原因', () => {
    expect(matchReason(null, 3)).toBe(NO_TAGS_HINT)
    expect(matchReason(undefined, 3)).toBe(NO_TAGS_HINT)
  })

  it('全部掌握 / 一项都不会 / 部分命中三种文案', () => {
    expect(matchReason(computeJobMatch(makeJob('a', ['Java', 'MySQL']), ['Java', 'MySQL']), 2)).toBe(
      '2 项技术要求你都已经掌握了',
    )
    expect(matchReason(computeJobMatch(makeJob('a', ['Java', 'MySQL']), ['Vue']), 1)).toBe(
      '2 项技术要求里你还不具备，建议先补 Java、MySQL',
    )
    expect(matchReason(computeJobMatch(makeJob('a', ['Java', 'MySQL', 'Redis']), ['Java']), 1)).toBe(
      '1/3 项技术要求已掌握，还差 MySQL、Redis',
    )
  })

  it('缺口超过两项时只点前两个并给出总数', () => {
    const reason = matchReason(
      computeJobMatch(makeJob('a', ['Java', 'MySQL', 'Redis', 'Docker']), ['Java']),
      1,
    )
    expect(reason).toBe('1/4 项技术要求已掌握，还差 MySQL、Redis 等 3 项')
  })
})

describe('纯函数约定', () => {
  it('不修改传入的岗位与技能列表', () => {
    const jobs = [makeJob('a', ['Java', 'Java']), makeJob('b', ['Go', ' '])]
    const mastered = ['Java', ' ']
    const jobsSnapshot = JSON.parse(JSON.stringify(jobs)) as Job[]
    computeMatches(jobs, mastered)
    computeJobMatch(jobs[0], mastered)
    expect(jobs).toEqual(jobsSnapshot)
    expect(mastered).toEqual(['Java', ' '])
  })
})
