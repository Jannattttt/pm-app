import { useEffect, useState, type ReactNode } from 'react'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useIssues, useUpdateIssue } from '../hooks/useIssues.ts'
import { ISSUE_STATUS_LABELS, type IssueStatus } from '../issueOptions.ts'
import type { Issue } from '../types.ts'
import { CreateIssueDialog } from './CreateIssueDialog.tsx'
import { IssueBoard } from './IssueBoard.tsx'
import { IssueGroupList } from './IssueGroupList.tsx'
import { moveControlId } from './issueView.ts'

interface IssueGroupsProps {
  workspaceId: string
  /** The issues to show, after filtering. Undefined until they have loaded. */
  issues: Issue[] | undefined
  emptyMessage: string
  view?: 'kanban' | 'list'
  /** Set when every issue is in this project. New issues then start in it. */
  projectId?: string
  isTitleHidden?: boolean
  filters?: ReactNode
  /** Whether a new issue would belong in this list. */
  canAddIssues?: boolean
  /** Shows the confirmation of a move to everyone, for lists that the issue then leaves. */
  isMoveMessageVisible?: boolean
}

/** Issues grouped by status, as a list or a board, where people can move and add them. */
export function IssueGroups({
  workspaceId,
  issues,
  emptyMessage,
  view = 'list',
  projectId,
  isTitleHidden,
  filters,
  canAddIssues = true,
  isMoveMessageVisible = false,
}: IssueGroupsProps) {
  const canEdit = useAccess().can('issue:create')
  const { data: allIssues, isError, refetch } = useIssues(workspaceId)
  const updateIssue = useUpdateIssue(workspaceId)
  const [newIssueStatus, setNewIssueStatus] = useState<IssueStatus | null>(null)

  const isMoving = updateIssue.isPending
  const movedIssueId = updateIssue.variables?.issueId
  const newStatus = updateIssue.variables?.changes.status
  const movedIssue = allIssues?.find(({ id }) => id === movedIssueId)
  // Shows a moved issue in its new place while it is being saved.
  const shownIssues = issues?.map((issue) =>
    isMoving && newStatus && issue.id === movedIssueId ? { ...issue, status: newStatus } : issue,
  )

  // The control was replaced when the issue moved, so keyboard users get their place back.
  useEffect(() => {
    if (isMoving || !movedIssueId || document.activeElement !== document.body) return
    document.getElementById(moveControlId(movedIssueId))?.focus({ preventScroll: true })
  }, [isMoving, movedIssueId])

  const viewProps = {
    isMoving,
    onMove: canEdit
      ? (issue: Issue, status: IssueStatus) =>
          updateIssue.mutate({ issueId: issue.id, changes: { status } })
      : undefined,
    onCreateIssue: canEdit && canAddIssues ? setNewIssueStatus : undefined,
  }

  return (
    <div className="relative space-y-3">
      <p role="status" className={isMoveMessageVisible ? 'text-sm text-slate-600' : 'sr-only'}>
        {updateIssue.isSuccess &&
          movedIssue &&
          `${movedIssue.key} was moved to ${ISSUE_STATUS_LABELS[movedIssue.status]}.`}
      </p>
      {updateIssue.isError && (
        <p role="alert" className="text-sm text-rose-600">
          We could not move {movedIssue?.key ?? 'the issue'}. Please try again.
        </p>
      )}
      <QuerySection
        title="Issues"
        isTitleHidden={isTitleHidden}
        query={{ data: shownIssues, isError, refetch }}
        emptyMessage={emptyMessage}
        filters={filters}
      >
        {(visibleIssues) =>
          view === 'kanban' ? (
            <IssueBoard issues={visibleIssues} {...viewProps} />
          ) : (
            <IssueGroupList issues={visibleIssues} showProject={!projectId} {...viewProps} />
          )
        }
      </QuerySection>
      {newIssueStatus && (
        <CreateIssueDialog
          workspaceId={workspaceId}
          defaultProjectId={projectId}
          defaultStatus={newIssueStatus}
          onClose={() => setNewIssueStatus(null)}
        />
      )}
    </div>
  )
}
