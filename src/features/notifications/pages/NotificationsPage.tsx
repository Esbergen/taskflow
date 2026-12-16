import { AsyncView, PageHeader } from '@/shared/ui'
import { NotificationList } from '../components/NotificationList'
import { useNotifications } from '../hooks/useNotifications'

export function NotificationsPage() {
  const { notifications, unreadCount, status, error, reload, markRead, markAllRead } =
    useNotifications()

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread`}
        actions={
          <button
            type="button"
            className="btn"
            onClick={() => void markAllRead()}
            disabled={unreadCount === 0}
          >
            Mark all as read
          </button>
        }
      />
      <AsyncView
        status={status}
        error={error}
        onRetry={() => void reload()}
        hasData={notifications.length > 0}
        isEmpty={notifications.length === 0}
        emptyMessage="You have no notifications"
      >
        <NotificationList items={notifications} onMarkRead={(id) => void markRead(id)} />
      </AsyncView>
    </>
  )
}
