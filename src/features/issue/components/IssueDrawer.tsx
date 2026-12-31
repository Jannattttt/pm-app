import type { ReactNode } from 'react'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Drawer } from '../../../components/ui/Drawer.tsx'
import { useIssues } from '../hooks/useIssues.ts'
import { IssueContent } from './IssueContent.tsx'

interface IssueDrawerProps {
  workspace: { id: string; name: string }
  issueKey: string
  onClose: () => void
}

/** Shows an issue over the current page. */
export function IssueDrawer({ workspace, issueKey, onClose }: IssueDrawerProps) {
  const { data: issues, isError, refetch } = useIssues(workspace.id)
  const issue = issues?.find(({ key }) => key === issueKey)

  let content: ReactNode
  if (issue) {
    content = <IssueContent key={issue.id} workspaceId={workspace.id} issue={issue} />
  } else if (issues) {
    content = (
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-slate-900">Issue not found</h2>
        <p className="text-sm break-words text-slate-600">
          {issueKey} does not exist in {workspace.name}. It may have been deleted, or it belongs to
          another workspace.
        </p>
      </div>
    )
  } else if (isError) {
    content = (
      <div role="alert" className="flex items-center gap-3 text-sm text-slate-600">
        We couldn't load this issue.
        <Button variant="outline" size="toolbar" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  } else {
    content = (
      <div role="status" className="space-y-4">
        <span className="sr-only">Loading issue</span>
        <div className="h-7 w-3/4 animate-pulse rounded-md bg-slate-100" />
        <div className="h-20 animate-pulse rounded-md bg-slate-100" />
        <div className="h-32 animate-pulse rounded-md bg-slate-100" />
      </div>
    )
  }

  return (
    <Drawer
      label={`Issue ${issueKey}`}
      closeLabel="Close issue"
      onClose={onClose}
      header={
        <>
          <span className="max-w-1/2 shrink-0 truncate font-mono text-xs font-medium text-slate-700">
            {issueKey}
          </span>
          {issue && (
            <span className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
              <ProjectBadge project={issue.project} />
              <span className="truncate">{issue.project.name}</span>
            </span>
          )}
        </>
      }
    >
      {content}
    </Drawer>
  )
}
