import { Modal } from '../../components/Modal'
import type { Job } from '../../types'

export function DeleteJobDialog({
  job,
  onCancel,
  onConfirm,
}: {
  job: Job
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Modal title="删除岗位" onClose={onCancel}>
      <p className="text-sm text-slate-600">
        确认删除「{job.company} · {job.title}」吗？删除后无法恢复。
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[40px] rounded-full px-4 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          取消
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[40px] rounded-full bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-500 active:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          删除
        </button>
      </div>
    </Modal>
  )
}
