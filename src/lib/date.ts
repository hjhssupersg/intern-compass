const DAY_MS = 86_400_000

function parseLocal(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatLocal(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayLocal(): string {
  return formatLocal(new Date())
}

export function addDays(date: string, days: number): string {
  const local = parseLocal(date)
  local.setDate(local.getDate() + days)
  return formatLocal(local)
}

export function daysUntil(deadline: string, today: string = todayLocal()): number {
  // 用 round 抵消个别时区夏令时造成的 ±1 小时偏移
  return Math.round((parseLocal(deadline).getTime() - parseLocal(today).getTime()) / DAY_MS)
}

function buildLocal(year: number, month: number, day: number): string | null {
  if (year < 2000 || year > 2099 || month < 1 || month > 12 || day < 1 || day > 31) return null
  const date = new Date(year, month - 1, day)
  // 2月30日这类不存在的日期会被 Date 顺延，回读校验挡掉
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return formatLocal(date)
}

/**
 * 从一句话里抽第一个日期并归一成 'YYYY-MM-DD'；没年份时按"月日已过取明年，否则今年"补全。
 * 只在含截止关键词的行上调用，避免把 JD 里的成立年份误当截止日期。
 */
export function parseDeadline(fragment: string, today: string = todayLocal()): string | null {
  const full = fragment.match(/(\d{4})\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*[日号]?/)
  if (full) {
    const iso = buildLocal(Number(full[1]), Number(full[2]), Number(full[3]))
    if (iso) return iso
  }
  const compact = fragment.match(/(?<!\d)(\d{4})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)/)
  if (compact) {
    const iso = buildLocal(Number(compact[1]), Number(compact[2]), Number(compact[3]))
    if (iso) return iso
  }
  const partial = fragment.match(/(?<![\d年月./-])(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*[日号]?(?![\d])/)
  if (!partial) return null
  const year = Number(today.slice(0, 4))
  const thisYear = buildLocal(year, Number(partial[1]), Number(partial[2]))
  if (!thisYear) return null
  return daysUntil(thisYear, today) < 0 ? buildLocal(year + 1, Number(partial[1]), Number(partial[2])) : thisYear
}