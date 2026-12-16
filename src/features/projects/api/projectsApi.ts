import type { HttpClient } from '@/shared/api'
import type { NewTaskInput, Project, Task, TaskStatus } from '../model/types'

/** Data-access layer of the projects feature (REST endpoints only). */
export interface ProjectsApi {
  getProjects(signal?: AbortSignal): Promise<Project[]>
  getTasks(projectId: string, signal?: AbortSignal): Promise<Task[]>
  createTask(projectId: string, input: NewTaskInput): Promise<Task>
  updateTaskStatus(taskId: string, status: TaskStatus): Promise<Task>
}

export function createProjectsApi(http: HttpClient): ProjectsApi {
  return {
    getProjects: (signal) => http.get<Project[]>('/projects', { signal }),
    getTasks: (projectId, signal) => http.get<Task[]>(`/projects/${projectId}/tasks`, { signal }),
    createTask: (projectId, input) => http.post<Task>(`/projects/${projectId}/tasks`, input),
    updateTaskStatus: (taskId, status) => http.patch<Task>(`/tasks/${taskId}`, { status }),
  }
}
