export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Project {
  id: string
  name: string
  description: string
  color: string
  dueDate: string
  taskCount: number
  completedCount: number
  /** 0..100, computed by the backend */
  progress: number
}

export interface Task {
  id: string
  projectId: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  assignee: string
  dueDate: string
  createdAt: string
}

export interface NewTaskInput {
  title: string
  priority: TaskPriority
  assignee: string
}

export const TASK_STATUSES: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
]

export const TASK_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high']
