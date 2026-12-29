import { Pencil } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import type { Issue } from '../types.ts'
import { DeleteIssueDialog } from './DeleteIssueDialog.tsx'
import { EditableIssueProperties, ReadOnlyIssueProperties } from './IssueProperties.tsx'
import { IssueTextForm } from './IssueTextForm.tsx'

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

interface IssueContentProps {
  workspaceId: string
  issue: Issue
}

/** Everything about one issue, editable where the person's permissions allow it. */
export function IssueContent({ workspaceId, issue }: IssueContentProps) {
  const { can } = useAccess()
  const canEdit = can('issue:create')
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  return (
    <div className="space-y-6">
      {isEditing && canEdit ? (
        <IssueTextForm
          workspaceId={workspaceId}
          issue={issue}
          onDone={() => setIsEditing(false)}
        />
      ) : (
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <h2 className="min-w-0 text-lg font-semibold break-words text-slate-900">
              {issue.title}
            </h2>
            {canEdit && (
              <Button
                variant="outline"
                size="toolbar"
                aria-label="Edit title and description"
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                Edit
              </Button>
            )}
          </div>
          <p className="text-sm break-words whitespace-pre-wrap text-slate-600">
            {issue.description || 'No description.'}
          </p>
        </div>
      )}
      <section aria-label="Details" className="border-t border-slate-200/80 pt-6">
        {canEdit ? (
          <EditableIssueProperties workspaceId={workspaceId} issue={issue} />
        ) : (
          <ReadOnlyIssueProperties issue={issue} />
        )}
      </section>
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 pt-6">
        <p className="text-xs text-slate-500">
          Reported by {issue.reporter.fullName} on{' '}
          <time dateTime={issue.createdAt}>{dateFormatter.format(new Date(issue.createdAt))}</time>.
          Updated{' '}
          <time dateTime={issue.updatedAt}>{dateFormatter.format(new Date(issue.updatedAt))}</time>.
        </p>
        {can('project:manage') && (
          <Button variant="outline" size="toolbar" onClick={() => setIsDeleting(true)}>
            Delete issue
          </Button>
        )}
      </div>
      {isDeleting && (
        <DeleteIssueDialog
          workspaceId={workspaceId}
          issue={issue}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </div>
  )
}
