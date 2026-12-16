import { formatDate } from '@/shared/lib'
import { TASK_STATUSES } from '../model/types'
import type { Task, TaskStatus } from '../model/types'

interface TaskBoardProps {
  tasks: Task[]
  updatingIds: Record<string, boolean>
  onStatusChange: (task: Task, status: TaskStatus) => void
}

/** Presentational Kanban board: data in through props, user intent out through callbacks. */
export function TaskBoard({ tasks, updatingIds, onStatusChange }: TaskBoardProps) {
  return (
    <div className="board">
      {TASK_STATUSES.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.value)
        return (
          <section key={column.value} className="board__column" aria-label={column.label}>
            <header className="board__column-header">
              <span className={`dot dot--${column.value}`} />
              {column.label}
              <span className="board__count">{columnTasks.length}</span>
            </header>
            {columnTasks.length === 0 && <p className="muted small">No tasks</p>}
            {columnTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                isUpdating={Boolean(updatingIds[task.id])}
                onStatusChange={onStatusChange}
              />
            ))}
          </section>
        )
      })}
    </div>
  )
}

interface TaskCardProps {
  task: Task
  isUpdating: boolean
  onStatusChange: (task: Task, status: TaskStatus) => void
}

function TaskCard({ task, isUpdating, onStatusChange }: TaskCardProps) {
  return (
    <article className={`task-card${isUpdating ? ' task-card--updating' : ''}`}>
      <div className="task-card__title">{task.title}</div>
      <div className="task-card__meta">
        <span className={`badge badge--${task.priority}`}>{task.priority}</span>
        <span>{task.assignee}</span>
        <span>Due {formatDate(task.dueDate)}</span>
      </div>
      <select
        className="select select--sm"
        aria-label={`Status of ${task.title}`}
        value={task.status}
        disabled={isUpdating}
        onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
      >
        {TASK_STATUSES.map((status) => (
          <option key={status.value} value={status.value}>
            {status.label}
          </option>
        ))}
      </select>
    </article>
  )
}
