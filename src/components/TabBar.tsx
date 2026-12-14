import { useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { TABS, buttonId, panelId, type TabId } from './tabs'

interface TabBarProps {
  active: TabId
  onChange: (tab: TabId) => void
}

export function TabBar({ active, onChange }: TabBarProps) {
  const buttons = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})
  const activeIndex = TABS.findIndex((tab) => tab.id === active)

  function handleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (!delta) return
    // 按 APG 标签页范式：左右方向键切换并让焦点跟随，Tab 键只进出面板一次
    event.preventDefault()
    const next = TABS[(index + delta + TABS.length) % TABS.length]
    onChange(next.id)
    buttons.current[next.id]?.focus()
  }

  return (
    <nav
      role="tablist"
      aria-label="页面切换"
      className="inline-flex rounded-full bg-indigo-100/70 p-1 ring-1 ring-indigo-200/60"
    >
      {TABS.map(({ id, label }, index) => {
        const isActive = index === activeIndex
        return (
          <button
            key={id}
            ref={(node) => {
              buttons.current[id] = node
            }}
            type="button"
            role="tab"
            id={buttonId(id)}
            aria-selected={isActive}
            aria-controls={panelId(id)}
            tabIndex={isActive ? 0 : -1}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onClick={() => onChange(id)}
            className={`min-h-[40px] rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:px-5 ${
              isActive
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-indigo-700'
            }`}
          >
            {label}
          </button>
        )
      })}
    </nav>
  )
}
