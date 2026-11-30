import { useState } from 'react'
import { suggestTags } from '../../lib/parser/dictionary'

interface TechTagPickerProps {
  tags: string[]
  onChange: (tags: string[]) => void
}

export function TechTagPicker({ tags, onChange }: TechTagPickerProps) {
  const [filter, setFilter] = useState('')
  const candidates = suggestTags(filter, tags)

  return (
    <div>
      <label className="text-xs font-medium text-slate-500" htmlFor="jd-tags">
        技术栈
      </label>
      <div className="mt-1.5 flex min-h-[40px] flex-wrap items-center gap-1.5">
        {tags.length === 0 && <span className="text-sm text-amber-600">没有识别到技术栈，可手动添加</span>}
        {tags.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => onChange(tags.filter((item) => item !== tag))}
            title="点击移除"
            className="flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            {tag}
            <span aria-hidden="true" className="text-sm leading-none">
              ×
            </span>
          </button>
        ))}
      </div>
      <input
        id="jd-tags"
        type="text"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        placeholder="搜索技术标签，如 Redis、K8s、小程序"
        className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />
      {candidates.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {candidates.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                onChange([...tags, tag])
                setFilter('')
              }}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              + {tag}
            </button>
          ))}
        </div>
      ) : (
        filter.trim() && (
          <p className="mt-2 text-xs text-slate-400">词典里没有"{filter.trim()}"，可在下方要求摘要里补充说明</p>
        )
      )}
    </div>
  )
}
