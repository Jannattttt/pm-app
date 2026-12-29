import { Bell } from 'lucide-react'
import { Popover } from '../ui/Popover.tsx'
import type { NotificationItem } from './types.ts'

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

interface NotificationsPopoverProps {
  notifications: NotificationItem[]
  unreadCount: number
}

export function NotificationsPopover({ notifications, unreadCount }: NotificationsPopoverProps) {
  return (
    <Popover
      label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      align="right"
      triggerClassName="relative flex h-9 w-9 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100"
      panelClassName="w-72 max-w-[calc(100vw-5rem)]"
      trigger={
        <>
          <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand ring-2 ring-white" />
          )}
        </>
      }
    >
      {() => (
        <>
          <h2 className="border-b border-slate-200/80 px-3 py-2 text-sm font-semibold text-slate-900">
            Notifications
          </h2>
          {notifications.length > 0 ? (
            <ul className="max-h-80 divide-y divide-slate-200/80 overflow-y-auto">
              {notifications.map((notification) => (
                <li key={notification.id} className="flex gap-2 px-3 py-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      notification.isRead ? 'bg-transparent' : 'bg-brand'
                    }`}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm text-slate-600">
                      {!notification.isRead && <span className="sr-only">Unread: </span>}
                      {notification.message}
                    </p>
                    <time dateTime={notification.createdAt} className="text-xs text-slate-400">
                      {dateFormatter.format(new Date(notification.createdAt))}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-col items-center gap-2 px-3 py-6 text-sm text-slate-600">
              <Bell className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
              You're all caught up
            </div>
          )}
        </>
      )}
    </Popover>
  )
}
