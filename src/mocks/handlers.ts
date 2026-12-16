import { delay } from 'msw'
import { http, HttpResponse } from 'msw/http'
import type { NewTaskInput, TaskStatus } from '@/features/projects'
import { STORAGE_KEYS } from '@/shared/config'
import { addNotification, computeDashboardStats, db, nextId, toProjectDto, toPublicUser } from './db'

/**
 * Mock REST API (Mock Service Worker). The browser sends real HTTP requests; the service
 * worker intercepts them and answers from these handlers. Same contract a real backend would serve.
 */
const API = '/api'
const LATENCY_MS = 500

function findUser(request: Request) {
  const token = request.headers.get('Authorization')?.replace('Bearer ', '')
  return db.users.find((user) => `mock-token-${user.id}` === token) ?? null
}

const json = (body: unknown, status = 200) => HttpResponse.json(body as never, { status })
const error = (status: number, message: string) => json({ message }, status)

/** Common checks for protected endpoints: latency, auth, simulated failures (Settings page). */
async function guard(request: Request): Promise<Response | null> {
  await delay(LATENCY_MS)
  if (!findUser(request)) return error(401, 'Unauthorized')
  if (localStorage.getItem(STORAGE_KEYS.simulateApiErrors) === 'true') {
    return error(500, 'Simulated server error (disable it in Settings → Developer options)')
  }
  return null
}

export const handlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    await delay(LATENCY_MS)
    const { email, password } = (await request.json()) as { email: string; password: string }
    const user = db.users.find((u) => u.email === email.toLowerCase() && u.password === password)
    if (!user) return error(401, 'Invalid email or password')
    return json({ token: `mock-token-${user.id}`, user: toPublicUser(user) })
  }),

  http.get(`${API}/auth/me`, async ({ request }) => {
    await delay(200)
    const user = findUser(request)
    return user ? json(toPublicUser(user)) : error(401, 'Unauthorized')
  }),

  http.patch(`${API}/users/me`, async ({ request }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    const user = findUser(request)!
    const update = (await request.json()) as { name?: string; position?: string }
    if (update.name !== undefined && update.name.trim().length < 2) {
      return error(400, 'Name must be at least 2 characters')
    }
    Object.assign(user, update)
    return json(toPublicUser(user))
  }),

  http.get(`${API}/projects`, async ({ request }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    return json(db.projects.map(toProjectDto))
  }),

  http.get(`${API}/projects/:projectId/tasks`, async ({ request, params }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    const projectId = String(params.projectId)
    if (!db.projects.some((p) => p.id === projectId)) return error(404, 'Project not found')
    return json(db.tasks.filter((t) => t.projectId === projectId))
  }),

  http.post(`${API}/projects/:projectId/tasks`, async ({ request, params }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    const projectId = String(params.projectId)
    const project = db.projects.find((p) => p.id === projectId)
    if (!project) return error(404, 'Project not found')
    const input = (await request.json()) as NewTaskInput
    if (!input.title || input.title.trim().length < 3) {
      return error(400, 'Title must be at least 3 characters')
    }
    const task = {
      id: nextId('t'),
      projectId,
      title: input.title.trim(),
      status: 'todo' as const,
      priority: input.priority,
      assignee: input.assignee,
      dueDate: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      createdAt: new Date().toISOString(),
    }
    db.tasks.push(task)
    addNotification({ title: 'New task created', message: `"${task.title}" was added to ${project.name}.`, type: 'task' })
    return json(task, 201)
  }),

  http.patch(`${API}/tasks/:taskId`, async ({ request, params }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    const task = db.tasks.find((t) => t.id === String(params.taskId))
    if (!task) return error(404, 'Task not found')
    const { status } = (await request.json()) as { status: TaskStatus }
    const wasDone = task.status === 'done'
    task.status = status
    if (!wasDone && status === 'done') {
      addNotification({ title: 'Task completed', message: `"${task.title}" was moved to Done.`, type: 'task' })
    }
    return json(task)
  }),

  http.get(`${API}/dashboard/stats`, async ({ request }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    return json(computeDashboardStats())
  }),

  http.get(`${API}/notifications`, async ({ request }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    return json(db.notifications)
  }),

  http.patch(`${API}/notifications/:id/read`, async ({ request, params }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    const notification = db.notifications.find((n) => n.id === String(params.id))
    if (!notification) return error(404, 'Notification not found')
    notification.read = true
    return json(notification)
  }),

  http.post(`${API}/notifications/read-all`, async ({ request }) => {
    const blocked = await guard(request)
    if (blocked) return blocked
    db.notifications.forEach((n) => {
      n.read = true
    })
    return new HttpResponse(null, { status: 204 })
  }),
]
