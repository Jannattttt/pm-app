import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { useIssues } from '../hooks/useIssues.ts'
import { IssueContent } from './IssueContent.tsx'

interface IssueDrawerProps {
  workspace: { id: string; name: string }
  issueKey: string
  onClose: () => void
}

/** Slides in from the right over the current page. */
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
    <Dialog
      label={`Issue ${issueKey}`}
      onClose={onClose}
      className="mr-0 ml-auto h-dvh max-h-none w-full max-w-lg translate-x-0 overflow-hidden border-l border-slate-200 bg-white shadow-xl transition-transform duration-200 motion-reduce:transition-none starting:translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-12 shrink-0 items-center gap-3 border-b border-slate-200/80 px-4 sm:px-6">
          <span className="max-w-1/2 shrink-0 truncate font-mono text-xs font-medium text-slate-700">
            {issueKey}
          </span>
          {issue && (
            <span className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
              <ProjectBadge project={issue.project} />
              <span className="truncate">{issue.project.name}</span>
            </span>
          )}
          <button
            type="button"
            aria-label="Close issue"
            onClick={onClose}
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">{content}</div>
      </div>
    </Dialog>
  )
}
