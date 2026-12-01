import { describe, expect, it } from 'vitest'
import { addDays, daysUntil, parseDeadline, parseDeadlineEnd, todayLocal } from './date'

describe('todayLocal', () => {
  it('返回本地 YYYY-MM-DD，与本机日期一致', () => {
    const now = new Date()
    const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate(),
    ).padStart(2, '0')}`
    expect(todayLocal()).toBe(expected)
    expect(todayLocal()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('addDays', () => {
  it('普通加天', () => {
    expect(addDays('2026-11-24', 2)).toBe('2026-11-26')
  })

  it('跨月', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
  })

  it('跨年', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('闰年二月', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01')
  })

  it('负数回退跨月', () => {
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })

  it('加零不变', () => {
    expect(addDays('2026-11-24', 0)).toBe('2026-11-24')
  })
})

describe('daysUntil', () => {
  it('未来为正', () => {
    expect(daysUntil('2026-11-26', '2026-11-24')).toBe(2)
  })

  it('当天为零', () => {
    expect(daysUntil('2026-11-24', '2026-11-24')).toBe(0)
  })

  it('过去为负', () => {
    expect(daysUntil('2026-11-20', '2026-11-24')).toBe(-4)
  })

  it('跨月差值正确', () => {
    expect(daysUntil('2026-12-01', '2026-11-24')).toBe(7)
  })
})

describe('parseDeadline', () => {
  it('中文年月日', () => {
    expect(parseDeadline('投递截止时间：2026年7月30日')).toBe('2026-07-30')
    expect(parseDeadline('2026 年 12 月 1 号截止')).toBe('2026-12-01')
  })

  it('分隔符写法', () => {
    expect(parseDeadline('截止 2026-07-30')).toBe('2026-07-30')
    expect(parseDeadline('截止 2026/7/30')).toBe('2026-07-30')
    expect(parseDeadline('截止 2026.7.30')).toBe('2026-07-30')
    expect(parseDeadline('截止 20260730')).toBe('2026-07-30')
  })

  it('无年份：以今天为基准，未过取今年、已过取明年', () => {
    expect(parseDeadline('7月30日截止', '2026-11-30')).toBe('2027-07-30')
    expect(parseDeadline('12.31 截止', '2026-11-30')).toBe('2026-12-31')
    expect(parseDeadline('1月5日前投递', '2026-11-30')).toBe('2027-01-05')
  })

  it('非法日期与无日期返回 null', () => {
    expect(parseDeadline('2月30日截止')).toBeNull()
    expect(parseDeadline('13.45 截止')).toBeNull()
    expect(parseDeadline('1999年1月1日截止')).toBeNull()
    expect(parseDeadline('招满即止')).toBeNull()
  })

  it('行内多个日期取第一个', () => {
    expect(parseDeadline('截止 2026-12-31，面试 2027-01-05')).toBe('2026-12-31')
  })
})

describe('parseDeadlineEnd', () => {
  it('日期区间取最晚的一天作为截止', () => {
    expect(parseDeadlineEnd('投递时间：2026.11.1-2026.12.20', '2026-11-30')).toBe('2026-12-20')
    expect(parseDeadlineEnd('报名 2026年12月1日 至 2027年1月10日', '2026-11-30')).toBe('2027-01-10')
  })

  it('只有一个日期时与 parseDeadline 一致', () => {
    expect(parseDeadlineEnd('截止 2026-12-31', '2026-11-30')).toBe('2026-12-31')
    expect(parseDeadlineEnd('12月20日前投递', '2026-11-30')).toBe('2026-12-20')
  })

  it('无年份的区间按今年未过取今年折算', () => {
    expect(parseDeadlineEnd('投递 12月1日-12月20日', '2026-11-30')).toBe('2026-12-20')
  })

  it('没有日期时返回 null', () => {
    expect(parseDeadlineEnd('招满即止')).toBeNull()
    expect(parseDeadlineEnd('')).toBeNull()
  })
})