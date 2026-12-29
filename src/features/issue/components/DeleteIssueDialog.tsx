import { ConfirmDialog } from '../../../components/common/ConfirmDialog.tsx'
import { useIssueLink } from '../hooks/useIssueLink.ts'
import { useDeleteIssue } from '../hooks/useIssues.ts'
import type { Issue } from '../types.ts'

interface DeleteIssueDialogProps {
  workspaceId: string
  issue: Issue
  onClose: () => void
}

export function DeleteIssueDialog({ workspaceId, issue, onClose }: DeleteIssueDialogProps) {
  const { closeIssue } = useIssueLink()
  const deleteIssue = useDeleteIssue(workspaceId, issue.id, closeIssue)

  return (
    <ConfirmDialog
      title="Delete issue?"
      confirmLabel="Delete issue"
      loadingLabel="Deleting..."
      isPending={deleteIssue.isPending}
      errorMessage={
        deleteIssue.isError ? 'We could not delete the issue. Please try again.' : undefined
      }
      onConfirm={() => deleteIssue.mutate()}
      onClose={onClose}
    >
      <span className="font-medium">
        {issue.key} {issue.title}
      </span>{' '}
      will be deleted for everyone in the workspace. This cannot be undone. To keep a record of it,
      set its status to Canceled instead.
    </ConfirmDialog>
  )
}
