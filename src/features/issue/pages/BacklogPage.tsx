import { useAccess } from '../../access/hooks/useAccess.ts'
import { IssueGroups } from '../components/IssueGroups.tsx'
import { useIssues } from '../hooks/useIssues.ts'
import { ISSUE_PRIORITIES } from '../issueOptions.ts'
import type { Issue } from '../types.ts'

const byPriority = (a: Issue, b: Issue) =>
  ISSUE_PRIORITIES.indexOf(a.priority) - ISSUE_PRIORITIES.indexOf(b.priority)

export function BacklogPage() {
  const { workspace } = useAccess().activeMembership
  const { data } = useIssues(workspace.id)
  const backlog = data?.filter(({ status }) => status === 'backlog').sort(byPriority)

  return (
    <div className="space-y-6 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Backlog</h1>
        <p className="text-sm text-slate-600">
          Work that is not planned yet, most important first. Move an issue to To Do when it is
          ready to start.
        </p>
      </header>
      <IssueGroups
        key={workspace.id}
        workspaceId={workspace.id}
        issues={backlog}
        isTitleHidden
        isMoveMessageVisible
        emptyMessage="The backlog is empty."
      />
    </div>
  )
}
