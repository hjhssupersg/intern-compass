import { useCallback, useRef } from 'react'
import { KeyboardCode, closestCenter, pointerWithin } from '@dnd-kit/core'
import type {
  Announcements,
  ClientRect,
  CollisionDetection,
  KeyboardCodes,
  KeyboardCoordinateGetter,
  ScreenReaderInstructions,
  SensorContext,
} from '@dnd-kit/core'
import type { Job, Status } from '../../types'
import { STATUS_LABELS } from '../../types'

/**
 * 空格拾取与放下、Esc 取消；Enter 不进 start/end，留给"回车打开详情"。
 * Tab 仍作为 end，否则拖动中按 Tab 会把焦点移走却仍处于拖拽态。
 */
export const BOARD_KEYBOARD_CODES: KeyboardCodes = {
  start: [KeyboardCode.Space],
  cancel: [KeyboardCode.Esc],
  end: [KeyboardCode.Space, KeyboardCode.Tab],
}

function jobLabel(activeData: unknown): string {
  const job = (activeData as { job?: Job } | undefined)?.job
  return job ? `「${job.company} · ${job.title}」` : '该岗位'
}

function statusOf(overData: unknown): Status | null {
  const status = (overData as { status?: unknown } | undefined)?.status
  return typeof status === 'string' && status in STATUS_LABELS ? (status as Status) : null
}

export const BOARD_ANNOUNCEMENTS: Announcements = {
  onDragStart({ active }) {
    return `已拾起${jobLabel(active.data.current)}。按左右方向键选择状态列，按空格放下，按 Esc 取消。`
  },
  onDragOver({ active, over }) {
    const status = over ? statusOf(over.data.current) : null
    return status ? `${jobLabel(active.data.current)}当前位置：${STATUS_LABELS[status]}` : undefined
  },
  onDragEnd({ active, over }) {
    const status = over ? statusOf(over.data.current) : null
    return status
      ? `${jobLabel(active.data.current)}已移动到${STATUS_LABELS[status]}`
      : `${jobLabel(active.data.current)}未移动，已放回原处`
  },
  onDragCancel({ active }) {
    return `已取消拖动，${jobLabel(active.data.current)}保持原状态`
  },
}

export const BOARD_SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    '按空格键拾起当前岗位卡片。拾起后按左右方向键在六个投递状态之间移动，' +
    '再按空格键放下，或按 Esc 键取消。',
}

export const BOARD_ACCESSIBILITY = {
  announcements: BOARD_ANNOUNCEMENTS,
  restoreFocus: true,
  screenReaderInstructions: BOARD_SCREEN_READER_INSTRUCTIONS,
}

function centerOf(rect: ClientRect) {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

function containsPoint(rect: ClientRect, point: { x: number; y: number }): boolean {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom
}

/** 隐藏的列与超出屏幕的 chips 量出来是 0 尺寸，参与计算会把定位拽到屏幕左上角 */
function visibleRects(droppableRects: SensorContext['droppableRects']): ClientRect[] {
  const visible: ClientRect[] = []
  for (const rect of droppableRects.values()) {
    if (rect.width >= 2 && rect.height >= 2) visible.push(rect)
  }
  return visible
}

/**
 * 方向键一次跳到相邻状态列（而不是 25px 爬格）：把被拖卡片的中心对齐到目标放置区的中心，
 * 键盘拖拽时改用 closestCenter 才判定得到命中。
 */
export const boardKeyboardCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
  const direction =
    event.code === KeyboardCode.Right ? 1 : event.code === KeyboardCode.Left ? -1 : 0
  const { collisionRect } = context
  if (!direction || !collisionRect) return

  const from = centerOf(collisionRect)
  const candidates = visibleRects(context.droppableRects)
    .filter((rect) => !containsPoint(rect, from))
    .filter((rect) => (centerOf(rect).x - from.x) * direction > 0)
    .sort((a, b) => Math.abs(centerOf(a).x - from.x) - Math.abs(centerOf(b).x - from.x))
  const target = candidates[0]
  if (!target) return

  return {
    x: centerOf(target).x - collisionRect.width / 2,
    y: centerOf(target).y - collisionRect.height / 2,
  }
}

/**
 * 鼠标/触摸沿用 pointerWithin（拖到列外不落位、弹回原列）；
 * 键盘拖拽时 pointerCoordinates 是"相对起点位移 + 0"，pointerWithin 判不出目标，改用 closestCenter。
 */
export function useBoardCollisionDetection() {
  const isKeyboardDrag = useRef(false)
  const collisionDetection = useCallback<CollisionDetection>(
    (args) => (isKeyboardDrag.current ? closestCenter(args) : pointerWithin(args)),
    [],
  )

  function markKeyboardDrag(activatorEvent: Event | null) {
    isKeyboardDrag.current = activatorEvent?.type === 'keydown'
  }

  function resetKeyboardDrag() {
    isKeyboardDrag.current = false
  }

  return { collisionDetection, markKeyboardDrag, resetKeyboardDrag }
}
