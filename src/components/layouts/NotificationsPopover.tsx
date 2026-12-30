import { Bell } from 'lucide-react'
import { Link } from 'react-router'
import { formatTimeAgo } from '../../lib/formatTimeAgo.ts'
import { Popover } from '../ui/Popover.tsx'
import type { LoadStatus, NotificationItem } from './types.ts'

const VISIBLE_NOTIFICATIONS = 5

const TEXT_ACTION_CLASSES =
  'rounded-sm text-xs font-medium text-brand hover:underline focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none'

export interface NotificationsPopoverProps {
  /** Latest first. */
  notifications: NotificationItem[]
  notificationsStatus: LoadStatus
  unreadCount: number
  onReadNotification: (notificationId: string) => void
  onReadAllNotifications: () => void
}

export function NotificationsPopover({
  notifications,
  notificationsStatus,
  unreadCount,
  onReadNotification,
  onReadAllNotifications,
}: NotificationsPopoverProps) {
  return (
    <Popover
      label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      align="right"
      triggerClassName="relative flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100"
      panelClassName="w-80 max-w-[calc(100vw-2rem)]"
      trigger={
        <>
          <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />
          )}
        </>
      }
    >
      {(close) => (
        <>
          <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 px-3 py-2">
            <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
            {unreadCount > 0 && (
              <button
                type="button"
                className={TEXT_ACTION_CLASSES}
                onClick={() => {
                  onReadAllNotifications()
                  // The button is about to disappear, so focus returns to the bell.
                  close()
                }}
              >
                Mark all as read
              </button>
            )}
          </div>
          {notifications.length > 0 ? (
            <ul className="max-h-80 divide-y divide-slate-200/80 overflow-y-auto">
              {notifications
                .slice(0, VISIBLE_NOTIFICATIONS)
                .map(({ id, message, createdAt, isRead, to }) => (
                  <li key={id}>
                    <Link
                      to={to}
                      onClick={() => {
                        if (!isRead) onReadNotification(id)
                        close()
                      }}
                      className="flex gap-2 px-3 py-2.5 transition-colors hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none focus-visible:ring-inset"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          isRead ? 'bg-transparent' : 'bg-brand'
                        }`}
                      />
                      <span className="min-w-0 space-y-0.5">
                        <span className="block text-sm break-words text-slate-600">
                          {!isRead && <span className="sr-only">Unread: </span>}
                          {message}
                        </span>
                        <time dateTime={createdAt} className="block text-xs text-slate-400">
                          {formatTimeAgo(createdAt)}
                        </time>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          ) : notificationsStatus === 'success' ? (
            <div className="flex flex-col items-center gap-2 px-3 py-6 text-sm text-slate-600">
              <Bell className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
              You're all caught up
            </div>
          ) : notificationsStatus === 'error' ? (
            <p className="px-3 py-6 text-center text-sm text-slate-600">
              Notifications could not be loaded
            </p>
          ) : (
            <div role="status" className="space-y-2 p-3">
              <span className="sr-only">Loading notifications</span>
              <div className="h-10 animate-pulse rounded-md bg-slate-100" />
              <div className="h-10 animate-pulse rounded-md bg-slate-100" />
            </div>
          )}
          <div className="border-t border-slate-200/80 px-3 py-2 text-center">
            <Link to="/notifications" onClick={close} className={TEXT_ACTION_CLASSES}>
              View all notifications
            </Link>
          </div>
        </>
      )}
    </Popover>
  )
}
