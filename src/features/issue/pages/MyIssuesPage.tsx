import { useAccess } from '../../access/hooks/useAccess.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { IssuesSection } from '../components/IssuesSection.tsx'
import { NO_FILTERS, type IssueFilterValues } from '../issueFilters.ts'

const OPEN_ISSUES: IssueFilterValues = { ...NO_FILTERS, status: 'open' }

export function MyIssuesPage() {
  const { workspace } = useAccess().activeMembership
  const userId = useSessionStore((state) => state.session?.user.id)
  if (!userId) return null

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">My Issues</h1>
        <p className="text-sm text-slate-600">Issues assigned to you in {workspace.name}.</p>
      </header>
      {/* The filters belong to one workspace, so they start again in another. */}
      <IssuesSection
        key={workspace.id}
        workspaceId={workspace.id}
        assigneeId={userId}
        defaultFilters={OPEN_ISSUES}
        emptyMessage="Nothing is assigned to you in this workspace."
      />
    </div>
  )
}
