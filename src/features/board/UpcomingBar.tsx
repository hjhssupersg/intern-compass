import { collectUpcoming, countdownText } from '../../lib/upcoming'
import type { Job } from '../../types'
import { STATUS_LABELS } from '../../types'

/** 手机上超过这个数量就折叠，避免提醒条把看板挤到屏幕外 */
const MAX_VISIBLE = 8

const URGENCY_STYLES = {
  soon: 'bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-100',
  later: 'bg-indigo-50 text-indigo-700 ring-indigo-200 hover:bg-indigo-100',
}

interface UpcomingBarProps {
  jobs: Job[]
  /** 点击提醒条目：定位到该岗位并打开详情 */
  onFocusJob: (job: Job) => void
}

export function UpcomingBar({ jobs, onFocusJob }: UpcomingBarProps) {
  const items = collectUpcoming(jobs)
  if (items.length === 0) return null

  const visible = items.slice(0, MAX_VISIBLE)
  const expired = items.filter((item) => item.days < 0).length

  return (
    <section
      aria-label="本周要处理"
      className="mb-4 rounded-xl bg-white/70 px-4 py-3 shadow-card ring-1 ring-indigo-100/80"
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 className="text-sm font-semibold text-slate-900">本周要处理 {items.length} 个</h2>
        <p className="text-xs text-slate-500">
          7 天内截止的岗位{expired > 0 ? `，其中 ${expired} 个已过期` : ''}，点一下直接看详情
        </p>
      </div>
      {/* 窄屏走横向单行滚动，与看板状态 chips 同一交互语言，避免提醒条占满首屏 */}
      <ul className="mt-2.5 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-x-visible md:pb-0">
        {visible.map(({ job, days }) => (
          <li key={job.id} className="max-w-[300px] shrink-0">
            <button
              type="button"
              onClick={() => onFocusJob(job)}
              className={`flex min-h-[40px] max-w-full items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                days <= 3 ? URGENCY_STYLES.soon : URGENCY_STYLES.later
              }`}
            >
              <span className="truncate">
                {job.company} · {job.title}
              </span>
              <span className="shrink-0 opacity-80">
                {countdownText(days)} · {STATUS_LABELS[job.status]}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {items.length > visible.length && (
        <p className="mt-1.5 text-xs text-slate-400">
          另有 {items.length - visible.length} 个较晚截止的未显示
        </p>
      )}
    </section>
  )
}
