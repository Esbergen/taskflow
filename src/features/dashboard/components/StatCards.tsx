import type { DashboardStats } from '../model/types'

export function StatCards({ totals }: { totals: DashboardStats['totals'] }) {
  const items = [
    { label: 'Projects', value: totals.projects, tone: 'default' },
    { label: 'Total tasks', value: totals.tasks, tone: 'default' },
    { label: 'Completed', value: totals.completed, tone: 'success' },
    { label: 'In progress', value: totals.inProgress, tone: 'info' },
    { label: 'Overdue', value: totals.overdue, tone: 'danger' },
  ]

  return (
    <div className="stats">
      {items.map((item) => (
        <div key={item.label} className={`card stat stat--${item.tone}`}>
          <span className="stat__label">{item.label}</span>
          <span className="stat__value">{item.value}</span>
        </div>
      ))}
    </div>
  )
}
