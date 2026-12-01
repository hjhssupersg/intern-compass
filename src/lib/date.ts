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

/** 按"完整年月日 → 8 位紧凑 → 只有月日"的顺序收集一句话里的所有合法日期 */
function collectDates(fragment: string, today: string): string[] {
  const found: string[] = []
  for (const match of fragment.matchAll(/(\d{4})\s*[年./-]\s*(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*[日号]?/g)) {
    const iso = buildLocal(Number(match[1]), Number(match[2]), Number(match[3]))
    if (iso) found.push(iso)
  }
  for (const match of fragment.matchAll(/(?<!\d)(\d{4})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?!\d)/g)) {
    const iso = buildLocal(Number(match[1]), Number(match[2]), Number(match[3]))
    if (iso) found.push(iso)
  }
  if (found.length > 0) return found

  const year = Number(today.slice(0, 4))
  // "12月1日-12月20日"里第二个日期紧跟区间符号，会被负向后顾挡掉，先按区间切开再逐段找
  for (const segment of fragment.split(/[-~－—至]/)) {
    for (const match of segment.matchAll(/(?<![\d年月./-])(\d{1,2})\s*[月./-]\s*(\d{1,2})\s*[日号]?(?![\d])/g)) {
      const month = Number(match[1])
      const day = Number(match[2])
      const thisYear = buildLocal(year, month, day)
      if (!thisYear) continue
      // 无年份的月日按"今年未过取今年、已过取明年"折算
      found.push(daysUntil(thisYear, today) < 0 ? (buildLocal(year + 1, month, day) ?? thisYear) : thisYear)
    }
  }
  return found
}

/**
 * 从一句话里抽第一个日期并归一成 'YYYY-MM-DD'；没年份时按"月日已过取明年，否则今年"补全。
 * 只在含截止关键词的行上调用，避免把 JD 里的成立年份误当截止日期。
 */
export function parseDeadline(fragment: string, today: string = todayLocal()): string | null {
  return collectDates(fragment, today)[0] ?? null
}

/** 一句话里有多个日期（如"投递时间：2026.11.1-2026.12.20"）时，截止取最晚的那个 */
export function parseDeadlineEnd(fragment: string, today: string = todayLocal()): string | null {
  const dates = collectDates(fragment, today)
  if (dates.length === 0) return null
  return dates.reduce((latest, date) => (date > latest ? date : latest))
}