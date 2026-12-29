import { useAccess } from '../../features/access/hooks/useAccess.ts'
import { useProjects } from '../../features/project/hooks/useProjects.ts'
import { MOCK_MY_ISSUES_COUNT, MOCK_NOTIFICATIONS } from './mockShellData.ts'

/** Data for the app shell. Issue counts and notifications are placeholders until those features exist. */
export function useAppShellData() {
  const { memberships, activeMembership } = useAccess()
  const activeWorkspace = activeMembership.workspace
  const { data: projects = [], status: projectsStatus } = useProjects(activeWorkspace.id)

  return {
    workspaces: memberships.map(({ workspace }) => workspace),
    activeWorkspace,
    projects,
    projectsStatus,
    notifications: MOCK_NOTIFICATIONS,
    unreadCount: MOCK_NOTIFICATIONS.filter((notification) => !notification.isRead).length,
    myIssuesCount: MOCK_MY_ISSUES_COUNT,
  }
}
