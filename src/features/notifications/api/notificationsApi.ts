import type { HttpClient } from '@/shared/api'
import type { AppNotification } from '../model/types'

export interface NotificationsApi {
  getAll(signal?: AbortSignal): Promise<AppNotification[]>
  markRead(id: string): Promise<AppNotification>
  markAllRead(): Promise<void>
}

export function createNotificationsApi(http: HttpClient): NotificationsApi {
  return {
    getAll: (signal) => http.get<AppNotification[]>('/notifications', { signal }),
    markRead: (id) => http.patch<AppNotification>(`/notifications/${id}/read`),
    markAllRead: () => http.post<void>('/notifications/read-all'),
  }
}
