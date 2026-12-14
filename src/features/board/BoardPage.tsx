import { useRef, useState, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { computeMatches } from '../../lib/match'
import type { InterviewStage, Job, JobMatch, Status } from '../../types'
import { STATUS_ORDER } from '../../types'
import { BoardColumn } from './BoardColumn'
import { BoardEmptyState } from './BoardEmptyState'
import { DeleteJobDialog } from './DeleteJobDialog'
import { JobCard } from './JobCard'
import { JobDetailModal } from './JobDetailModal'
import { BOARD_ACCESSIBILITY, BOARD_KEYBOARD_CODES, boardKeyboardCoordinates, useBoardCollisionDetection } from './keyboardDnd'
import { StatusChip } from './StatusChip'
import { UpcomingBar } from './UpcomingBar'

const EMPTY_MATCHES = new Map<string, JobMatch>()

export function BoardPage({
  jobs,
  mastered,
  onStageChange,
  onStatusChange,
  onDelete,
}: {
  jobs: Job[]
  /** 已掌握技能，用于算岗位匹配度 */
  mastered: string[]
  onStageChange: (jobId: string, stage: InterviewStage) => void
  onStatusChange: (jobId: string, status: Status) => void
  onDelete: (jobId: string) => void
}) {
  const [mobileStatus, setMobileStatus] = useState<Status>(
    () => STATUS_ORDER.find((status) => jobs.some((job) => job.status === status)) ?? 'todo',
  )
  const [activeJob, setActiveJob] = useState<Job | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null)
  const [detailJobId, setDetailJobId] = useState<string | null>(null)
  const detailJob = jobs.find((job) => job.id === detailJobId) ?? null
  // 窄屏看板是横向滚动容器，提醒条定位时需要把目标列滚进视口
  const columnRefs = useRef<Partial<Record<Status, HTMLDivElement | null>>>({})

  function handleFocusJob(job: Job) {
    setDetailJobId(job.id)
    setMobileStatus(job.status)
    columnRefs.current[job.status]?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }
  const sensors = useSensors(
    // 鼠标与触摸统一长按 200ms 触发（2026-11-28 用户确认）；tolerance 允许按住时轻微手抖
    useSensor(MouseSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    // 键盘：焦点落在卡片上按空格拾取，左右方向键换列（M5 可访问性）
    // scrollBehavior 用 auto：窄屏看板是横向滚动容器，方向键靠瞬时滚动把目标列移到卡片下方
    useSensor(KeyboardSensor, {
      keyboardCodes: BOARD_KEYBOARD_CODES,
      coordinateGetter: boardKeyboardCoordinates,
      scrollBehavior: 'auto',
    }),
  )
  const { collisionDetection, markKeyboardDrag, resetKeyboardDrag } = useBoardCollisionDetection()
  // 匹配度在卡片与详情弹窗共用同一份计算结果，技能勾选变化后自动重算
  // 一个技能都没勾时整体不显示，避免出现 6 张卡全是 0% 的误导（详情里给引导文案）
  const matches = useMemo(
    () => (mastered.length === 0 ? EMPTY_MATCHES : computeMatches(jobs, mastered)),
    [jobs, mastered],
  )

  function handleDragStart(event: DragStartEvent) {
    markKeyboardDrag(event.activatorEvent)
    setActiveJob(jobs.find((job) => job.id === event.active.id) ?? null)
  }

  function handleDragEnd(event: DragEndEvent) {
    resetKeyboardDrag()
    setActiveJob(null)
    const target = event.over?.data.current?.status as Status | undefined
    const job = jobs.find((item) => item.id === event.active.id)
    if (target && job && job.status !== target) {
      onStatusChange(job.id, target)
      // 手机单列视图跟随落列切换，否则卡片离开当前列后看似"消失"
      setMobileStatus(target)
    }
  }

  if (jobs.length === 0) {
    return <BoardEmptyState />
  }

  // CSS 的 prefers-reduced-motion 管不到 WAAPI，落位动画单独关掉
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <DndContext
      accessibility={BOARD_ACCESSIBILITY}
      collisionDetection={collisionDetection}
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        resetKeyboardDrag()
        setActiveJob(null)
      }}
    >
      {/* 超宽屏封顶，避免看板列宽脱离页头节奏（1440 及以下不受影响） */}
      <section className="mx-auto max-w-[1400px]">
        <UpcomingBar jobs={jobs} onFocusJob={handleFocusJob} />
        <p className="mb-2 text-sm text-slate-500">
          共 {jobs.length} 个岗位 · 长按卡片拖到目标列改状态
          <span className="hidden md:inline"> · 键盘可按 Tab 聚焦卡片、空格拾取、左右方向键换列</span>
        </p>
        <p className="mb-3 text-xs text-slate-400 md:hidden">长按卡片拖到下方状态标签即可改状态</p>
        <div className="mb-4 flex gap-2.5 overflow-x-auto md:hidden">
          {STATUS_ORDER.map((status) => (
            <StatusChip
              key={status}
              status={status}
              count={jobs.filter((job) => job.status === status).length}
              active={mobileStatus === status}
              onSelect={setMobileStatus}
            />
          ))}
        </div>
        <div className="md:flex md:items-start md:gap-3 md:overflow-x-auto md:pb-3 xl:grid xl:grid-cols-6 xl:items-start xl:overflow-visible">
          {STATUS_ORDER.map((status) => (
            <div
              key={status}
              ref={(node) => {
                columnRefs.current[status] = node
              }}
              className={`${mobileStatus === status ? '' : 'hidden'} md:block md:w-60 md:shrink-0 xl:w-auto`}
            >
              <BoardColumn
                status={status}
                jobs={jobs.filter((job) => job.status === status)}
                matches={matches}
                onStageChange={onStageChange}
                onRequestDelete={(jobId) =>
                  setDeleteTarget(jobs.find((job) => job.id === jobId) ?? null)
                }
                onOpenDetail={setDetailJobId}
              />
            </div>
          ))}
        </div>
      </section>
      <DragOverlay dropAnimation={reduceMotion ? { duration: 0 } : undefined}>
        {activeJob && (
          <div className="rotate-2 drop-shadow-xl">
            <JobCard job={activeJob} match={matches.get(activeJob.id)} onStageChange={() => undefined} onRequestDelete={() => undefined} />
          </div>
        )}
      </DragOverlay>
      {deleteTarget && (
        <DeleteJobDialog
          job={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            onDelete(deleteTarget.id)
            setDeleteTarget(null)
          }}
        />
      )}
      {detailJob && (
        <JobDetailModal
          job={detailJob}
          match={matches.get(detailJob.id)}
          masteredCount={mastered.length}
          onClose={() => setDetailJobId(null)}
        />
      )}
    </DndContext>
  )
}