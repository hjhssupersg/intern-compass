import { useEffect, useRef } from 'react'
import { useDraggable } from '@dnd-kit/core'
import type { InterviewStage, Job } from '../../types'
import { JobCard } from './JobCard'

export function DraggableJobCard({
  job,
  onStageChange,
  onRequestDelete,
  onOpenDetail,
}: {
  job: Job
  onStageChange: (jobId: string, stage: InterviewStage) => void
  onRequestDelete: (jobId: string) => void
  onOpenDetail: (jobId: string) => void
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: job.id })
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
      className={`touch-manipulation cursor-grab active:cursor-grabbing ${isDragging ? 'opacity-40' : ''}`}
    >
      <JobCard job={job} onStageChange={onStageChange} onRequestDelete={onRequestDelete} />
    </div>
  )
}