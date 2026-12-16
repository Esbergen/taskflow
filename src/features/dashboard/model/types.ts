export interface DashboardStats {
  totals: {
    projects: number
    tasks: number
    completed: number
    inProgress: number
    overdue: number
  }
  tasksByStatus: Array<{ key: string; label: string; count: number }>
  projectProgress: Array<{ projectId: string; name: string; progress: number }>
  generatedAt: string
}
