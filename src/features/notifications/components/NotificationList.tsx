import { timeAgo } from '@/shared/lib'
import type { AppNotification, NotificationType } from '../model/types'

const ICONS: Record<NotificationType, string> = { task: '✅', project: '📁', system: '💬' }

interface NotificationListProps {
  items: AppNotification[]
  onMarkRead: (id: string) => void
}

export function NotificationList({ items, onMarkRead }: NotificationListProps) {
  return (
    <ul className="card notification-list">
      {items.map((n) => (
        <li key={n.id} className={`notification${n.read ? '' : ' notification--unread'}`}>
          <span className="notification__icon" aria-hidden="true">
            {ICONS[n.type]}
          </span>
          <div className="notification__body">
            <div className="notification__title">{n.title}</div>
            <div className="muted">{n.message}</div>
            <div className="small muted">{timeAgo(n.createdAt)}</div>
          </div>
          {!n.read && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onMarkRead(n.id)}>
              Mark as read
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
