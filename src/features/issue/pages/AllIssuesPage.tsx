import { useAccess } from '../../access/hooks/useAccess.ts'
import { IssuesSection } from '../components/IssuesSection.tsx'

export function AllIssuesPage() {
  const { workspace } = useAccess().activeMembership

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">All Issues</h1>
        <p className="text-sm text-slate-600">Every issue in {workspace.name}.</p>
      </header>
      {/* The filters belong to one workspace, so they start again in another. */}
      <IssuesSection
        key={workspace.id}
        workspaceId={workspace.id}
        emptyMessage="No issues in this workspace yet."
      />
    </div>
  )
}
