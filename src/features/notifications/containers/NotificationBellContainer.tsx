import { NotificationBell } from '../components/NotificationBell'
import { useNotifications } from '../hooks/useNotifications'

/** Smart wrapper placed in the app header; the bell itself stays presentational. */
export function NotificationBellContainer() {
  const { unreadCount } = useNotifications()
  return <NotificationBell unreadCount={unreadCount} />
}
