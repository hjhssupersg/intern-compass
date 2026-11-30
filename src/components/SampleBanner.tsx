interface SampleBannerProps {
  onAdd: () => void
  onRemove: () => void
}

const BUTTON =
  'min-h-[40px] shrink-0 rounded-lg bg-white px-3 text-sm font-semibold text-indigo-600 ring-1 ring-indigo-200 transition hover:bg-indigo-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'

export function SampleBanner({ onAdd, onRemove }: SampleBannerProps) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm text-indigo-700 ring-1 ring-indigo-100">
      <p className="min-w-0 flex-1">
        示例岗位帮你快速了解产品，添加或撤销都不影响你自己粘贴的岗位。
      </p>
      <button type="button" onClick={onAdd} className={BUTTON}>
        添加示例
      </button>
      <button type="button" onClick={onRemove} className={BUTTON}>
        撤销示例
      </button>
    </div>
  )
}