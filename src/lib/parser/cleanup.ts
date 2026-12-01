/** 招聘文案里的薪资与杂讯清洗，只作用于解析阶段的行文本，不影响 rawJD 原文 */

const SALARY_PATTERNS: RegExp[] = [
  // 15-20k / 15k-20k / 1.5-2万 / 300-400元：要求后半段带单位，避免误吃 2026-12-31 这类日期
  /\d+(?:\.\d+)?\s*[kK千万]?\s*[-~－—至]\s*\d+(?:\.\d+)?\s*[kK千万元](?:\s*\/\s*(?:天|月|年|小时))?/g,
  // 3000 元/月
  /\d+(?:\.\d+)?\s*[kK千万元]\s*\/\s*(?:天|月|年|小时)/g,
  // ·14薪
  /[·•]?\s*\d+\s*薪/g,
  /(?:薪资|薪酬|待遇)?面议/g,
]

const NOISE_LINE = /^(福利|薪资|薪酬|待遇|补贴|联系方式|联系我们|其他|备注|公司介绍|关于我们|关于公司)/

/** 去掉薪资写法及其残留的分隔符；日期不含薪资单位，不会被误删 */
export function stripSalary(line: string): string {
  let out = line
  for (const pattern of SALARY_PATTERNS) out = out.replace(pattern, '')
  if (out === line) return line
  return out
    // 薪资值被删空后，"薪资："这类标签一并去掉，别留半截
    .replace(/(?:薪资|薪酬|待遇)\s*[:：]?\s*(?=[，,、;；。]|$)/g, '')
    .replace(/([，,、;；])\1+/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+(?=[（(：:])/g, '')
    .replace(/\s*[/／、,，;；\-—]\s*$/g, '')
    .replace(/^\s*[/／、,，;；]\s*/, '')
    .trim()
}

export function isNoiseLine(line: string): boolean {
  return NOISE_LINE.test(line.trim())
}

/** 公司名尾部的括号补充说明去掉，如"卓望数码（中国移动控股）"→"卓望数码" */
export function stripParenSuffix(value: string): string {
  const stripped = value.replace(/\s*[（(][^）)]*[）)]\s*$/, '').trim()
  return stripped.length >= 2 ? stripped : value.trim()
}

/** 城市多于 2 个时只展示前两个 + 数量，避免地点字段被撑爆 */
export function formatCities(cities: string[]): string {
  if (cities.length === 0) return ''
  if (cities.length <= 2) return cities.join('、')
  return `${cities.slice(0, 2).join('、')} 等 ${cities.length} 地`
}
