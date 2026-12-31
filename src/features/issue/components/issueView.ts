import type { IssueStatus } from '../issueOptions.ts'
import type { Issue } from '../types.ts'

/** What the list and the board have in common. */
export interface IssueViewProps {
  issues: Issue[]
  /** Whether a move is being saved. Only one runs at a time. */
  isMoving: boolean
  /** Omit when the person cannot edit issues. */
  onMove?: (issue: Issue, status: IssueStatus) => void
  /** Omit when the person cannot create issues. */
  onCreateIssue?: (status: IssueStatus) => void
}

/** Finds an issue's move control again after the issue has moved to another group. */
export const moveControlId = (issueId: string) => `move-${issueId}`

/** The bar beside a status's name, in the colour of its badge. */
export const STATUS_MARKER_CLASSES: Record<IssueStatus, string> = {
  backlog: 'bg-indigo-500',
  todo: 'bg-indigo-500',
  in_progress: 'bg-amber-500',
  in_review: 'bg-purple-500',
  done: 'bg-emerald-500',
  canceled: 'bg-rose-500',
}
