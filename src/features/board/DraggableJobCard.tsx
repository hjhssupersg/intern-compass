import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { useDraggable } from '@dnd-kit/core'
import type { InterviewStage, Job, JobMatch } from '../../types'
import { JobCard } from './JobCard'

export function DraggableJobCard({
  job,
  match,
  onStageChange,
  onRequestDelete,
  onOpenDetail,
}: {
  job: Job
  match?: JobMatch | null
  onStageChange: (jobId: string, stage: InterviewStage) => void
  onRequestDelete: (jobId: string) => void
  onOpenDetail: (jobId: string) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: job.id,
    data: { job },
    attributes: { roleDescription: '可拖动的岗位卡片' },
  })
  const sensorKeyDown = listeners?.onKeyDown as
    | ((event: ReactKeyboardEvent<HTMLDivElement>) => void)
    | undefined
  // 拖拽结束瞬间若浏览器仍派发 click，不应当成"点击查看详情"
  const wasDragging = useRef(false)
  useEffect(() => {
    if (isDragging) wasDragging.current = true
  }, [isDragging])

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => {
        if (wasDragging.current) {
          wasDragging.current = false
          return
        }
        onOpenDetail(job.id)
      }}
      onKeyDown={(event) => {
        // 焦点在卡片内的 × 或轮次按钮上时，空格/回车归按钮自己用，不启动拖拽
        if (event.target !== event.currentTarget) return
        // Enter 不在键盘拖拽的触发键里，回车 = 打开详情（div 上的回车不会自动派发 click）
        if (event.key === 'Enter') {
          event.preventDefault()
          onOpenDetail(job.id)
          return
        }
        sensorKeyDown?.(event)
      }}
      className={`touch-manipulation cursor-grab rounded-xl active:cursor-grabbing focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
        isDragging ? 'opacity-40' : ''
      }`}
    >
      <JobCard job={job} match={match} onStageChange={onStageChange} onRequestDelete={onRequestDelete} />
    </div>
  )
}