export type TabId = 'board' | 'skills' | 'gap'

export const TABS: { id: TabId; label: string }[] = [
  { id: 'board', label: '看板' },
  { id: 'skills', label: '我的技能' },
  { id: 'gap', label: '差距分析' },
]

/** 标签按钮与面板的 id 关联：TabBar 用 buttonId，main 用 panelId */
export function buttonId(tab: TabId) {
  return `tab-${tab}`
}

export function panelId(tab: TabId) {
  return `tabpanel-${tab}`
}
