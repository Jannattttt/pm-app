import { useAccess } from '../../features/access/hooks/useAccess.ts'
import { useIssues } from '../../features/issue/hooks/useIssues.ts'
import { isOpenStatus } from '../../features/issue/issueOptions.ts'
import { useProjects } from '../../features/project/hooks/useProjects.ts'
import { MOCK_NOTIFICATIONS } from './mockShellData.ts'

/** Data for the app shell. Notifications are placeholders until that feature exists. */
export function useAppShellData(userId: string) {
  const { memberships, activeMembership } = useAccess()
  const activeWorkspace = activeMembership.workspace
  const { data: projects = [], status: projectsStatus } = useProjects(activeWorkspace.id)
  const { data: issues } = useIssues(activeWorkspace.id)

  return {
    workspaces: memberships.map(({ workspace }) => workspace),
    activeWorkspace,
    projects,
    projectsStatus,
    notifications: MOCK_NOTIFICATIONS,
    unreadCount: MOCK_NOTIFICATIONS.filter((notification) => !notification.isRead).length,
    myIssuesCount: issues?.filter(
      ({ assignee, status }) => assignee?.userId === userId && isOpenStatus(status),
    ).length,
  }
}
