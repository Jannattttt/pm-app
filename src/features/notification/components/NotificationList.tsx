import { ArrowRightLeft, FolderPlus, UserCheck, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { formatTimeAgo } from '../../../lib/formatTimeAgo.ts'
import { useNotificationLink } from '../hooks/useNotificationLink.ts'
import { getNotificationMessage } from '../notificationMessage.ts'
import type { Notification, NotificationKind, SetReadRequest } from '../types.ts'

const KIND_DISPLAY: Record<NotificationKind, { icon: LucideIcon; badge: string }> = {
  issue_assigned: { icon: UserCheck, badge: 'bg-brand/10 text-brand' },
  issue_status_changed: { icon: ArrowRightLeft, badge: 'bg-amber-50 text-amber-600' },
  project_added: { icon: FolderPlus, badge: 'bg-emerald-50 text-emerald-600' },
}

interface NotificationListProps {
  notifications: Notification[]
  onSetRead: (request: SetReadRequest) => void
}

export function NotificationList({ notifications, onSetRead }: NotificationListProps) {
  const getLink = useNotificationLink()

  return (
    <ul className="divide-y divide-slate-200/80 rounded-xl border border-slate-200">
      {notifications.map((notification) => {
        const { id, kind, isRead, createdAt, project } = notification
        const { icon: Icon, badge } = KIND_DISPLAY[kind]
        const message = getNotificationMessage(notification)
        return (
          <li key={id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${badge}`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 basis-48 space-y-0.5">
              <Link
                to={getLink(notification)}
                onClick={() => !isRead && onSetRead({ notificationIds: [id], isRead: true })}
                className={`rounded-sm text-sm break-words hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none ${
                  isRead ? 'text-slate-600' : 'font-medium text-slate-900'
                }`}
              >
                {!isRead && <span className="sr-only">Unread: </span>}
                {message}
              </Link>
              <p className="text-xs text-slate-500">
                {project.name} · <time dateTime={createdAt}>{formatTimeAgo(createdAt)}</time>
              </p>
            </div>
            <div className="ml-11 flex items-center gap-3 sm:ml-0">
              {!isRead && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand" />}
              <Button
                variant="outline"
                size="toolbar"
                aria-label={`Mark as ${isRead ? 'unread' : 'read'}: ${message}`}
                onClick={() => onSetRead({ notificationIds: [id], isRead: !isRead })}
              >
                Mark as {isRead ? 'unread' : 'read'}
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
