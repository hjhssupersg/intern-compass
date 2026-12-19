interface SkillChipProps {
  tag: string
  checked: boolean
  /** 进行中岗位里出现该标签的岗位数，技能页用于提示"补它能覆盖几个岗位" */
  count?: number
  /** 桌面端悬停预览该技能出现在哪些岗位 */
  title?: string
  onToggle: (tag: string) => void
}

export function SkillChip({ tag, checked, count, title, onToggle }: SkillChipProps) {
  return (
    <button
      type="button"
      title={title}
      aria-pressed={checked}
      onClick={() => onToggle(tag)}
      className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
        checked
          ? 'bg-indigo-600 text-white hover:bg-indigo-500'
          : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-indigo-50 hover:text-indigo-600 hover:ring-indigo-200'
      }`}
    >
      <span aria-hidden="true" className="text-xs leading-none">
        {checked ? '✓' : '+'}
      </span>
      {tag}
      {typeof count === 'number' && count > 0 && (
        <span className={`text-xs ${checked ? 'text-indigo-100' : 'text-slate-400'}`}>{count}</span>
      )}
    </button>
  )
}
