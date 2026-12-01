import { describe, expect, it } from 'vitest'
import { formatCities, isNoiseLine, stripParenSuffix, stripSalary } from './cleanup'

describe('stripSalary', () => {
  it('删掉常见薪资写法与残留分隔符', () => {
    expect(stripSalary('地点/薪资：北京/广州/昆明/西安 / 15-20k')).toBe('地点/薪资：北京/广州/昆明/西安')
    expect(stripSalary('福利：七险二金、安家补贴 3000 元/月（前三年）')).toBe('福利：七险二金、安家补贴（前三年）')
    expect(stripSalary('要求：熟悉 Java，薪资 300-400元/天，13 薪，入职时间 2027年3月1日')).toBe(
      '要求：熟悉 Java，入职时间 2027年3月1日',
    )
    expect(stripSalary('薪资面议')).toBe('')
  })

  it('不含薪资的行原样返回，日期不会被误删', () => {
    const range = '投递时间：2026.11.1-2026.12.20'
    expect(stripSalary(range)).toBe(range)
    expect(stripSalary('截止 2026-12-31')).toBe('截止 2026-12-31')
    expect(stripSalary('12月20日前投递')).toBe('12月20日前投递')
    expect(stripSalary('负责订单服务的接口开发，熟悉 Java 与 MySQL')).toBe(
      '负责订单服务的接口开发，熟悉 Java 与 MySQL',
    )
  })
})

describe('isNoiseLine', () => {
  it('福利与联系方式这类行不进要求摘要', () => {
    expect(isNoiseLine('福利：七险二金、公积金 12%')).toBe(true)
    expect(isNoiseLine('联系方式：hr@example.com')).toBe(true)
    expect(isNoiseLine('要求：熟悉 Java 与 MySQL')).toBe(false)
  })
})

describe('stripParenSuffix', () => {
  it('去掉公司名尾部的括号补充，剩余过短时保留原值', () => {
    expect(stripParenSuffix('卓望数码（中国移动控股）')).toBe('卓望数码')
    expect(stripParenSuffix('腾讯云智研发子公司')).toBe('腾讯云智研发子公司')
    expect(stripParenSuffix('（北京）')).toBe('（北京）')
  })
})

describe('formatCities', () => {
  it('两个以内直接列出，超过两个只展示前两个加数量', () => {
    expect(formatCities([])).toBe('')
    expect(formatCities(['重庆'])).toBe('重庆')
    expect(formatCities(['北京', '上海'])).toBe('北京、上海')
    expect(formatCities(['北京', '广州', '西安', '昆明'])).toBe('北京、广州 等 4 地')
  })
})
