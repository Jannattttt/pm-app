import { useAccess } from '../../features/access/hooks/useAccess.ts'
import { MOCK_MY_ISSUES_COUNT, MOCK_NOTIFICATIONS, MOCK_PROJECTS } from './mockShellData.ts'

/** Placeholder data source for the app shell. Replace the mocks with TanStack Query hooks. */
export function useAppShellData() {
  const { memberships, activeMembership } = useAccess()
  const activeWorkspace = activeMembership.workspace

  return {
    workspaces: memberships.map(({ workspace }) => workspace),
    activeWorkspace,
    projects: MOCK_PROJECTS[activeWorkspace.id] ?? [],
    notifications: MOCK_NOTIFICATIONS,
    unreadCount: MOCK_NOTIFICATIONS.filter((notification) => !notification.isRead).length,
    myIssuesCount: MOCK_MY_ISSUES_COUNT,
  }
}
