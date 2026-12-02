import { describe, expect, it } from 'vitest'
import { KeyboardCode } from '@dnd-kit/core'
import type { ClientRect, KeyboardCodes } from '@dnd-kit/core'
import { BOARD_KEYBOARD_CODES, boardKeyboardCoordinates } from './keyboardDnd'

function rect(left: number, width: number): ClientRect {
  return {
    width,
    height: 400,
    top: 100,
    left,
    right: left + width,
    bottom: 500,
    x: left,
    y: 100,
  }
}

function keyDown(code: KeyboardCode) {
  return { code, key: code, preventDefault() {} } as unknown as KeyboardEvent
}

const COLUMNS = new Map<string, ClientRect>([
  ['column-todo', rect(0, 240)],
  ['column-applied', rect(260, 240)],
  ['column-written', rect(520, 240)],
  // 手机单列视图下未选中的列宽高为 0，必须被跳过
  ['column-offer', { ...rect(780, 0), height: 0 }],
])

function context(collisionLeft: number) {
  return {
    collisionRect: rect(collisionLeft, 200),
    droppableRects: COLUMNS,
  }
}

describe('boardKeyboardCoordinates', () => {
  it('向右跳到下一列，并把卡片中心对齐到目标列中心', () => {
    // 卡片在 todo 列（中心 x=120），目标 applied 列中心 x=380
    const coords = boardKeyboardCoordinates(keyDown(KeyboardCode.Right), {
      active: 'job-1',
      currentCoordinates: { x: 20, y: 100 },
      context: context(20) as never,
    })
    expect(coords).toEqual({ x: 280, y: 100 })
  })

  it('向左跳到上一列', () => {
    // 卡片中心 x=380（applied 列），目标 todo 列中心 x=120
    const coords = boardKeyboardCoordinates(keyDown(KeyboardCode.Left), {
      active: 'job-1',
      currentCoordinates: { x: 280, y: 100 },
      context: context(280) as never,
    })
    expect(coords).toEqual({ x: 20, y: 100 })
  })

  it('跳过零尺寸（隐藏）列，已包含卡片中心的列不作为目标', () => {
    // 卡片中心 x=620（written 列内），written 右侧只有隐藏的 offer 列，越不过去
    const coords = boardKeyboardCoordinates(keyDown(KeyboardCode.Right), {
      active: 'job-1',
      currentCoordinates: { x: 520, y: 100 },
      context: context(520) as never,
    })
    expect(coords).toBeUndefined()
  })

  it('上下键与无碰撞矩形时不返回坐标', () => {
    const base = { active: 'job-1', currentCoordinates: { x: 20, y: 100 }, context: context(20) as never }
    expect(boardKeyboardCoordinates(keyDown(KeyboardCode.Down), base)).toBeUndefined()
    expect(
      boardKeyboardCoordinates(keyDown(KeyboardCode.Right), {
        ...base,
        context: { collisionRect: null, droppableRects: COLUMNS } as never,
      }),
    ).toBeUndefined()
  })
})

describe('BOARD_KEYBOARD_CODES', () => {
  it('空格拾取与放下、Esc 取消，Enter 不参与拖拽', () => {
    const codes: KeyboardCodes = BOARD_KEYBOARD_CODES
    expect(codes.start).toEqual([KeyboardCode.Space])
    expect(codes.cancel).toEqual([KeyboardCode.Esc])
    expect(codes.end).toContain(KeyboardCode.Space)
    expect(codes.start).not.toContain(KeyboardCode.Enter)
    expect(codes.end).not.toContain(KeyboardCode.Enter)
  })
})
