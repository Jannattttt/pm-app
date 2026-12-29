import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { IssueTable } from '../components/IssueTable.tsx'
import { useIssues, useUpdateIssue } from '../hooks/useIssues.ts'
import { ISSUE_PRIORITIES } from '../issueOptions.ts'
import type { Issue } from '../types.ts'

const byPriority = (a: Issue, b: Issue) =>
  ISSUE_PRIORITIES.indexOf(a.priority) - ISSUE_PRIORITIES.indexOf(b.priority)

export function BacklogPage() {
  const { can, activeMembership } = useAccess()
  const { workspace } = activeMembership
  const { data, isError, refetch } = useIssues(workspace.id)
  const updateIssue = useUpdateIssue(workspace.id)
  const backlog = data?.filter(({ status }) => status === 'backlog').sort(byPriority)
  const movedIssue = data?.find(({ id }) => id === updateIssue.variables?.issueId)

  const renderMoveButton = (issue: Issue) => (
    <Button
      variant="outline"
      size="toolbar"
      aria-label={`Move ${issue.key} to To Do`}
      className="whitespace-nowrap"
      disabled={updateIssue.isPending}
      onClick={() => updateIssue.mutate({ issueId: issue.id, changes: { status: 'todo' } })}
    >
      Move to To Do
    </Button>
  )

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Backlog</h1>
        <p className="text-sm text-slate-600">
          Work that is not planned yet, most important first. Move an issue to To Do when it is
          ready to start.
        </p>
      </header>
      <div className="space-y-3">
        <p role="status" className="text-sm text-slate-600">
          {updateIssue.isSuccess && movedIssue && `${movedIssue.key} was moved to To Do.`}
        </p>
        {updateIssue.isError && (
          <p role="alert" className="text-sm text-rose-600">
            We could not move {movedIssue?.key ?? 'the issue'}. Please try again.
          </p>
        )}
        <QuerySection
          title="Issues"
          query={{ data: backlog, isError, refetch }}
          emptyMessage="The backlog is empty."
        >
          {(issues) => (
            <IssueTable
              issues={issues}
              renderAction={can('issue:create') ? renderMoveButton : undefined}
            />
          )}
        </QuerySection>
      </div>
    </div>
  )
}
