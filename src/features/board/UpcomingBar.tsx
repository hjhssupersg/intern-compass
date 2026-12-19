import { collectUpcoming, countdownText } from '../../lib/upcoming'
import type { Job } from '../../types'
import { STATUS_LABELS } from '../../types'

/** 手机上超过这个数量就折叠，避免提醒条把看板挤到屏幕外 */
const MAX_VISIBLE = 8

const BAR_STYLES = {
  urgent: {
    box: 'border-rose-500 bg-rose-50 ring-rose-200',
    icon: 'text-rose-600',
    badge: 'bg-rose-600 text-white',
  },
  calm: {
    box: 'border-amber-500 bg-amber-50 ring-amber-200',
    icon: 'text-amber-600',
    badge: 'bg-amber-500 text-white',
  },
}

const URGENCY_STYLES = {
  soon: 'bg-white text-rose-700 ring-rose-300 hover:bg-rose-50',
  later: 'bg-white text-amber-800 ring-amber-300 hover:bg-amber-50',
}

interface UpcomingBarProps {
  jobs: Job[]
  /** 点击提醒条目：定位到该岗位并打开详情 */
  onFocusJob: (job: Job) => void
}

function AlertIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`h-4 w-4 shrink-0 ${className}`} aria-hidden="true">
      <path d="M12 3.5 2.8 19.5h18.4L12 3.5Z" strokeLinejoin="round" />
      <path d="M12 9.5v4.5M12 16.8v.2" strokeLinecap="round" />
    </svg>
  )
}

export function UpcomingBar({ jobs, onFocusJob }: UpcomingBarProps) {
  const items = collectUpcoming(jobs)
  if (items.length === 0) return null

  const visible = items.slice(0, MAX_VISIBLE)
  const expired = items.filter((item) => item.days < 0).length
  // 负天数（已过期）同样落在 <= 3 的紧迫档
  const hasUrgent = items.some((item) => item.days <= 3)
  const tone = hasUrgent ? BAR_STYLES.urgent : BAR_STYLES.calm

  return (
    <section
      aria-label="本周要处理"
      className={`mb-4 rounded-xl border-l-4 px-4 py-3 shadow-card ring-1 ${tone.box}`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
          <AlertIcon className={tone.icon} />
          本周要处理
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone.badge}`}>
            {items.length} 个
          </span>
        </h2>
        <p className="text-xs text-slate-600">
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
        <p className="mt-1.5 text-xs text-slate-500">
          另有 {items.length - visible.length} 个较晚截止的未显示
        </p>
      )}
    </section>
  )
}
