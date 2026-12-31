import { Ellipsis } from 'lucide-react'
import { ISSUE_STATUS_LABELS, ISSUE_STATUSES, type IssueStatus } from '../issueOptions.ts'
import type { Issue } from '../types.ts'
import { moveControlId } from './issueView.ts'
import { LabelOptions } from './LabelOptions.tsx'

interface MoveIssueSelectProps {
  issue: Issue
  disabled: boolean
  onMove: (status: IssueStatus) => void
}

/**
 * An icon with a native select on top. Unlike a popover, its list is not cut off by the scrolling
 * board, and it offers the same move as dragging to keyboard and touch users.
 */
export function MoveIssueSelect({ issue, disabled, onMove }: MoveIssueSelectProps) {
  return (
    <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200/50 hover:text-slate-900 has-focus-visible:ring-2 has-focus-visible:ring-brand/30">
      <Ellipsis className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      <select
        id={moveControlId(issue.id)}
        aria-label={`Move ${issue.key} to another status`}
        title="Move to another status"
        value={issue.status}
        disabled={disabled}
        onChange={(event) => onMove(event.target.value as IssueStatus)}
        className="absolute inset-0 cursor-pointer appearance-none text-sm text-slate-900 opacity-0"
      >
        <LabelOptions values={ISSUE_STATUSES} labels={ISSUE_STATUS_LABELS} />
      </select>
    </span>
  )
}
