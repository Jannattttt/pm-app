import { useState } from 'react'
import { Link } from 'react-router'
import { GroupHeading } from '../../../components/common/GroupHeading.tsx'
import { useIssueLink } from '../hooks/useIssueLink.ts'
import { ISSUE_STATUS_LABELS, ISSUE_STATUSES, type IssueStatus } from '../issueOptions.ts'
import type { Issue } from '../types.ts'
import { IssueAssignee } from './IssueAssignee.tsx'
import { IssuePriorityBadge, IssueTypeLabel } from './IssueBadges.tsx'
import { IssueDueDate } from './IssueDueDate.tsx'
import { MoveIssueSelect } from './MoveIssueSelect.tsx'
import { STATUS_MARKER_CLASSES, type IssueViewProps } from './issueView.ts'

/** Kanban board with a column for each status. Cards can be dragged to another column. */
export function IssueBoard({ issues, isMoving, onMove, onCreateIssue }: IssueViewProps) {
  const [draggedIssue, setDraggedIssue] = useState<Issue | null>(null)
  const [targetStatus, setTargetStatus] = useState<IssueStatus | null>(null)

  const endDrag = () => {
    setDraggedIssue(null)
    setTargetStatus(null)
  }

  return (
    <div className="scrollbar-slim relative overflow-x-auto pb-3">
      <div className="grid auto-cols-[--spacing(68)] grid-flow-col gap-4">
        {ISSUE_STATUSES.map((status) => {
          const column = issues.filter((issue) => issue.status === status)
          const isTarget = targetStatus === status && draggedIssue?.status !== status

          return (
            <section
              key={status}
              aria-label={`${ISSUE_STATUS_LABELS[status]} issues`}
              onDragOver={(event) => {
                if (!draggedIssue) return
                // Allows dropping here.
                event.preventDefault()
                setTargetStatus(status)
              }}
              onDrop={(event) => {
                if (!draggedIssue) return
                event.preventDefault()
                if (draggedIssue.status !== status) onMove?.(draggedIssue, status)
                endDrag()
              }}
              className={`min-h-60 rounded-xl border p-2 transition-colors ${
                isTarget ? 'border-brand bg-brand/5' : 'border-slate-200/80 bg-slate-50'
              }`}
            >
              <GroupHeading
                label={ISSUE_STATUS_LABELS[status]}
                markerClassName={STATUS_MARKER_CLASSES[status]}
                count={column.length}
                itemName="issue"
                onAdd={onCreateIssue && (() => onCreateIssue(status))}
              />
              {column.length > 0 ? (
                <ul className="mt-1 space-y-2">
                  {column.map((issue) => (
                    <li
                      key={issue.id}
                      draggable={Boolean(onMove) && !isMoving}
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = 'move'
                        event.dataTransfer.setData('text/plain', issue.key)
                        setDraggedIssue(issue)
                      }}
                      onDragEnd={endDrag}
                      className={`space-y-2 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-600 shadow-sm transition-colors hover:border-slate-300 ${
                        onMove ? 'cursor-grab' : ''
                      } ${draggedIssue?.id === issue.id ? 'opacity-50' : ''}`}
                    >
                      <IssueCard issue={issue} isMoving={isMoving} onMove={onMove} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-2 py-3 text-xs text-slate-500">No issues</p>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}

interface IssueCardProps extends Pick<IssueViewProps, 'isMoving' | 'onMove'> {
  issue: Issue
}

function IssueCard({ issue, isMoving, onMove }: IssueCardProps) {
  const { linkTo } = useIssueLink()

  return (
    <>
      <div className="flex min-h-8 items-center justify-between gap-2">
        <span className="font-mono text-xs text-slate-500">{issue.key}</span>
        {onMove && (
          <MoveIssueSelect
            issue={issue}
            disabled={isMoving}
            onMove={(status) => onMove(issue, status)}
          />
        )}
      </div>
      <Link
        to={linkTo(issue.key)}
        // Otherwise the browser drags the link instead of the card.
        draggable={false}
        className="block rounded-sm font-medium break-words text-slate-900 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      >
        {issue.title}
      </Link>
      {issue.description && (
        <p className="line-clamp-2 text-xs break-words text-slate-500">{issue.description}</p>
      )}
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <IssuePriorityBadge priority={issue.priority} />
        <IssueTypeLabel type={issue.type} />
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-xs">
        {issue.dueDate ? (
          <IssueDueDate issue={issue} />
        ) : (
          <span className="text-slate-500">No due date</span>
        )}
        <IssueAssignee assignee={issue.assignee} />
      </div>
    </>
  )
}
