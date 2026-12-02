import { useState } from 'react'
import { ALL_TAG_NAMES, COMMON_TAGS } from '../../lib/parser/dictionary'
import { SkillChip } from './SkillChip'

const MAX_RESULTS = 24

interface DictTagSearchProps {
  mastered: string[]
  /** 上方岗位技术区已列出的标签，这里不再重复展示 */
  jobTags: string[]
  onToggle: (tag: string) => void
}

export function DictTagSearch({ mastered, jobTags, onToggle }: DictTagSearchProps) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const keyword = filter.trim().toLowerCase()
  const hits = keyword ? ALL_TAG_NAMES.filter((name) => name.toLowerCase().includes(keyword)) : []
  const listed = keyword ? hits.filter((name) => jobTags.includes(name)) : []
  const candidates = (keyword ? hits : COMMON_TAGS)
    .filter((name) => !jobTags.includes(name))
    .slice(0, MAX_RESULTS)

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-[40px] rounded-xl bg-white/70 px-4 text-sm font-medium text-indigo-600 shadow-card ring-1 ring-indigo-100/80 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
      >
        ＋ 从技术词典补充勾选（共 {ALL_TAG_NAMES.length} 个标签）
      </button>
    )
  }

  return (
    <section className="rounded-2xl bg-white/70 p-5 shadow-card ring-1 ring-indigo-100/80">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">从技术词典补充勾选</h2>
          <p className="mt-1 text-xs text-slate-500">
            岗位里没出现但你已经会的技术也可以勾上，差距分析会把它算进"已掌握"。
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="min-h-[40px] shrink-0 rounded-lg px-2 text-sm text-slate-400 transition hover:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
        >
          收起 ×
        </button>
      </div>
      <input
        type="text"
        value={filter}
        onChange={(event) => setFilter(event.target.value)}
        placeholder="搜索技术，如 Redis、K8s、小程序"
        className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />
      {candidates.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {candidates.map((tag) => (
            <SkillChip
              key={tag}
              tag={tag}
              checked={mastered.includes(tag)}
              onToggle={onToggle}
            />
          ))}
        </div>
      ) : keyword && listed.length > 0 ? (
        <p className="mt-3 text-xs text-slate-500">
          「{filter.trim()}」在上方「你的岗位里出现的技术」里，可直接勾选。
        </p>
      ) : keyword ? (
        <p className="mt-3 text-xs text-slate-400">
          词典里没有「{filter.trim()}」，可以先在岗位的要求摘要里补充说明。
        </p>
      ) : (
        <p className="mt-3 text-xs text-slate-400">这些岗位常用，输入关键词可浏览全部 {ALL_TAG_NAMES.length} 个标签。</p>
      )}
    </section>
  )
}
