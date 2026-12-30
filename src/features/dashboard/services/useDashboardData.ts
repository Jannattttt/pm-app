import { useQuery } from '@tanstack/react-query'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { issuesKey } from '../../issue/hooks/useIssues.ts'
import type { DashboardScope } from '../types/dashboard.types.ts'
import { dashboardService } from './dashboardService.ts'

/** Everything the dashboard shows for the active workspace. */
export function useDashboardData(selectedDate: string, scope: DashboardScope) {
  const workspaceId = useAccess().activeMembership.workspace.id
  const userId = useSessionStore((state) => state.session?.user.id) ?? ''

  return useQuery({
    // Under the issues key, so the dashboard also refreshes when issues or projects change.
    queryKey: [...issuesKey(workspaceId), 'dashboard', userId, selectedDate, scope],
    queryFn: () => dashboardService.getDashboard({ workspaceId, userId, selectedDate, scope }),
    // Keeps the page in place while another date or scope loads, but not another workspace.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === workspaceId ? previous : undefined,
  })
}
