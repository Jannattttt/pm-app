import { CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { NotificationList } from '../components/NotificationList.tsx'
import { useNotifications, useSetNotificationsRead } from '../hooks/useNotifications.ts'

export function NotificationsPage() {
  const { workspace } = useAccess().activeMembership
  const userId = useSessionStore((state) => state.session?.user.id) ?? ''
  const { data, isError, refetch } = useNotifications(workspace.id, userId)
  const setRead = useSetNotificationsRead(workspace.id, userId)
  const [showsOnlyUnread, setShowsOnlyUnread] = useState(false)
  const unread = data?.filter(({ isRead }) => !isRead) ?? []

  return (
    <div className="max-w-4xl space-y-8 p-4 md:p-5 lg:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-600">
            What others did in {workspace.name} that involves you.
          </p>
        </div>
        {unread.length > 0 && (
          <Button
            variant="outline"
            size="toolbar"
            onClick={() =>
              setRead.mutate({ notificationIds: unread.map(({ id }) => id), isRead: true })
            }
          >
            <CheckCheck className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Mark all as read
          </Button>
        )}
      </header>
      <div className="space-y-3">
        {setRead.isError && (
          <p role="alert" className="text-sm text-rose-600">
            We could not save that change. Please try again.
          </p>
        )}
        <QuerySection
          title={showsOnlyUnread ? 'Unread' : 'All'}
          query={{ data: showsOnlyUnread ? data && unread : data, isError, refetch }}
          emptyMessage={
            showsOnlyUnread && data?.length
              ? "You're all caught up."
              : 'Nothing yet. You will hear when someone assigns you an issue, moves one of yours or adds you to a project.'
          }
          action={
            Boolean(data?.length) && (
              <Select
                aria-label="Notifications to show"
                value={showsOnlyUnread ? 'unread' : 'all'}
                onChange={(event) => setShowsOnlyUnread(event.target.value === 'unread')}
              >
                <option value="all">All notifications</option>
                <option value="unread">Unread only</option>
              </Select>
            )
          }
        >
          {(notifications) => (
            <NotificationList notifications={notifications} onSetRead={setRead.mutate} />
          )}
        </QuerySection>
      </div>
    </div>
  )
}
