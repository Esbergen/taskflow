// Public API of the notifications feature.
export { createNotificationsApi } from './api/notificationsApi'
export type { NotificationsApi } from './api/notificationsApi'
export { fetchNotifications, notificationsReducer } from './model/notificationsSlice'
export type { NotificationsRootState, NotificationsState } from './model/notificationsSlice'
export type { AppNotification, NotificationType } from './model/types'
export { NotificationBellContainer } from './containers/NotificationBellContainer'
export { NotificationsPage } from './pages/NotificationsPage'
