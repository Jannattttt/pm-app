import { useAccess } from '../../features/access/hooks/useAccess.ts'
import { useIssues } from '../../features/issue/hooks/useIssues.ts'
import { isOpenStatus } from '../../features/issue/issueOptions.ts'
import { useNotificationLink } from '../../features/notification/hooks/useNotificationLink.ts'
import {
  useNotifications,
  useSetNotificationsRead,
} from '../../features/notification/hooks/useNotifications.ts'
import { getNotificationMessage } from '../../features/notification/notificationMessage.ts'
import { useProjects } from '../../features/project/hooks/useProjects.ts'

/** Data for the app shell, and the notification actions that go with it. */
export function useAppShellData(userId: string) {
  const { memberships, activeMembership } = useAccess()
  const activeWorkspace = activeMembership.workspace
  const { data: projects = [], status: projectsStatus } = useProjects(activeWorkspace.id)
  const { data: issues } = useIssues(activeWorkspace.id)
  const { data: notifications, status: notificationsStatus } = useNotifications(
    activeWorkspace.id,
    userId,
  )
  const { mutate: setRead } = useSetNotificationsRead(activeWorkspace.id, userId)
  const getNotificationLink = useNotificationLink()
  const unreadIds = (notifications ?? []).filter(({ isRead }) => !isRead).map(({ id }) => id)

  return {
    workspaces: memberships.map(({ workspace }) => workspace),
    activeWorkspace,
    projects,
    projectsStatus,
    notifications: (notifications ?? []).map((notification) => ({
      id: notification.id,
      message: getNotificationMessage(notification),
      to: getNotificationLink(notification),
      createdAt: notification.createdAt,
      isRead: notification.isRead,
    })),
    // A failed refresh keeps the list that was loaded before.
    notificationsStatus: notifications ? ('success' as const) : notificationsStatus,
    unreadCount: unreadIds.length,
    onReadNotification: (id: string) => setRead({ notificationIds: [id], isRead: true }),
    onReadAllNotifications: () => setRead({ notificationIds: unreadIds, isRead: true }),
    myIssuesCount: issues?.filter(
      ({ assignee, status }) => assignee?.userId === userId && isOpenStatus(status),
    ).length,
  }
}
