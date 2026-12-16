import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/model'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  selectAllNotifications,
  selectUnreadIds,
} from '../model/notificationsSlice'
import type { NotificationsRootState } from '../model/notificationsSlice'

export function useNotifications() {
  const dispatch = useAppDispatch()
  const notifications = useSelector(selectAllNotifications)
  const unreadIds = useSelector(selectUnreadIds)
  const status = useSelector((state: NotificationsRootState) => state.notifications.status)
  const error = useSelector((state: NotificationsRootState) => state.notifications.error)

  useEffect(() => {
    const request = dispatch(fetchNotifications())
    return () => request.abort()
  }, [dispatch])

  const reload = useCallback(() => dispatch(fetchNotifications({ force: true })), [dispatch])
  const markRead = useCallback((id: string) => dispatch(markNotificationRead(id)), [dispatch])
  const markAllRead = useCallback(
    () => dispatch(markAllNotificationsRead(unreadIds)),
    [dispatch, unreadIds],
  )

  return {
    notifications,
    unreadCount: unreadIds.length,
    status,
    error,
    reload,
    markRead,
    markAllRead,
  }
}
