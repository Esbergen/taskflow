import type { User } from '@/features/auth'
import type { DashboardStats } from '@/features/dashboard'
import type { AppNotification } from '@/features/notifications'
import type { Project, Task, TaskPriority, TaskStatus } from '@/features/projects'

/**
 * In-memory "database" of the mock backend (lives as long as the browser tab).
 * It plays the role of a real REST service, e.g. a Spring Boot application.
 */
interface UserRecord extends User {
  password: string
}
type ProjectRecord = Omit<Project, 'taskCount' | 'completedCount' | 'progress'>

const DAY = 86_400_000
const isoFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString()

let sequence = 100
export const nextId = (prefix: string) => `${prefix}${++sequence}`

type SeedTask = [projectId: string, title: string, status: TaskStatus, priority: TaskPriority, assignee: string, dueInDays: number]

const seedTasks: SeedTask[] = [
  ['p1', 'Design onboarding screens', 'done', 'high', 'Aigerim', -12],
  ['p1', 'Implement card payments', 'in_progress', 'high', 'Arman', 5],
  ['p1', 'Push notifications service', 'todo', 'medium', 'Dana', 14],
  ['p1', 'Biometric login', 'in_progress', 'high', 'Timur', 3],
  ['p1', 'App Store release checklist', 'todo', 'low', 'Madina', 25],
  ['p1', 'Transfer history screen', 'done', 'medium', 'Aigerim', -4],
  ['p2', 'Sales KPI dashboard', 'done', 'high', 'Nursultan', -8],
  ['p2', 'Finance data pipeline', 'in_progress', 'high', 'Dana', 2],
  ['p2', 'Role-based report access', 'todo', 'medium', 'Arman', 18],
  ['p2', 'Export reports to Excel', 'todo', 'low', 'Madina', -1],
  ['p2', 'Data quality checks', 'done', 'medium', 'Nursultan', -15],
  ['p3', 'New landing page', 'done', 'high', 'Madina', -6],
  ['p3', 'Blog CMS integration', 'done', 'medium', 'Timur', -3],
  ['p3', 'SEO audit fixes', 'in_progress', 'medium', 'Aigerim', 4],
  ['p3', 'Contact form spam protection', 'todo', 'low', 'Timur', -2],
  ['p4', 'Customer sync job', 'in_progress', 'high', 'Arman', 9],
  ['p4', 'Billing webhook handler', 'todo', 'high', 'Nursultan', 20],
  ['p4', 'Duplicate contacts cleanup', 'todo', 'medium', 'Dana', 30],
]

export const db = {
  users: [
    {
      id: 'u1',
      name: 'Demo User',
      email: 'demo@taskflow.dev',
      password: 'demo123',
      position: 'Project Manager',
    },
  ] as UserRecord[],

  projects: [
    { id: 'p1', name: 'Mobile Banking App', description: 'Customer app: payments, cards and transfers.', color: '#6366f1', dueDate: isoFromNow(30) },
    { id: 'p2', name: 'Analytics Platform', description: 'Internal BI dashboards for sales and finance.', color: '#0ea5e9', dueDate: isoFromNow(45) },
    { id: 'p3', name: 'Marketing Website', description: 'Landing pages, blog and SEO improvements.', color: '#f59e0b', dueDate: isoFromNow(12) },
    { id: 'p4', name: 'CRM Integration', description: 'Sync customer data between CRM and billing.', color: '#10b981', dueDate: isoFromNow(60) },
  ] as ProjectRecord[],

  tasks: seedTasks.map(([projectId, title, status, priority, assignee, dueInDays], index) => ({
    id: `t${index + 1}`,
    projectId,
    title,
    status,
    priority,
    assignee,
    dueDate: isoFromNow(dueInDays),
    createdAt: isoFromNow(-30 + index),
  })) as Task[],

  notifications: [
    { id: 'n1', title: 'Welcome to TaskFlow', message: 'Your workspace is ready.', type: 'system', read: true, createdAt: isoFromNow(-3) },
    { id: 'n2', title: 'Deadline approaching', message: 'Marketing Website is due in 12 days.', type: 'project', read: false, createdAt: isoFromNow(-1) },
    { id: 'n3', title: 'Task assigned to you', message: '"Finance data pipeline" needs a review.', type: 'task', read: false, createdAt: isoFromNow(-0.1) },
  ] as AppNotification[],
}

export function toPublicUser({ password: _password, ...user }: UserRecord): User {
  return user
}

export function toProjectDto(project: ProjectRecord): Project {
  const tasks = db.tasks.filter((t) => t.projectId === project.id)
  const completedCount = tasks.filter((t) => t.status === 'done').length
  return {
    ...project,
    taskCount: tasks.length,
    completedCount,
    progress: tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100),
  }
}

export function computeDashboardStats(): DashboardStats {
  const now = Date.now()
  const count = (status: TaskStatus) => db.tasks.filter((t) => t.status === status).length
  return {
    totals: {
      projects: db.projects.length,
      tasks: db.tasks.length,
      completed: count('done'),
      inProgress: count('in_progress'),
      overdue: db.tasks.filter((t) => t.status !== 'done' && new Date(t.dueDate).getTime() < now).length,
    },
    tasksByStatus: [
      { key: 'todo', label: 'To do', count: count('todo') },
      { key: 'in_progress', label: 'In progress', count: count('in_progress') },
      { key: 'done', label: 'Done', count: count('done') },
    ],
    projectProgress: db.projects.map((p) => ({
      projectId: p.id,
      name: p.name,
      progress: toProjectDto(p).progress,
    })),
    generatedAt: new Date().toISOString(),
  }
}

export function addNotification(notification: Omit<AppNotification, 'id' | 'read' | 'createdAt'>) {
  db.notifications.unshift({
    ...notification,
    id: nextId('n'),
    read: false,
    createdAt: new Date().toISOString(),
  })
}
