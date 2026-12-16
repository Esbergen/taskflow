export type NotificationType = 'task' | 'project' | 'system'

export interface AppNotification {
  id: string
  title: string
  message: string
  type: NotificationType
  read: boolean
  createdAt: string
}
