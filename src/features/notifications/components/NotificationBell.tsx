import { Link } from 'react-router'

export function NotificationBell({ unreadCount }: { unreadCount: number }) {
  return (
    <Link
      to="/notifications"
      className="icon-btn bell"
      aria-label={`Notifications: ${unreadCount} unread`}
      title="Notifications"
    >
      <span aria-hidden="true">🔔</span>
      {unreadCount > 0 && <span className="bell__badge">{unreadCount}</span>}
    </Link>
  )
}
