export const ISSUE_TYPES = ['feature', 'bug', 'task'] as const
export type IssueType = (typeof ISSUE_TYPES)[number]

export const ISSUE_TYPE_LABELS: Record<IssueType, string> = {
  feature: 'Feature',
  bug: 'Bug',
  task: 'Task',
}

/** In workflow order. */
export const ISSUE_STATUSES = [
  'backlog',
  'todo',
  'in_progress',
  'in_review',
  'done',
  'canceled',
] as const
export type IssueStatus = (typeof ISSUE_STATUSES)[number]

export const ISSUE_STATUS_LABELS: Record<IssueStatus, string> = {
  backlog: 'Backlog',
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
  canceled: 'Canceled',
}

/** Most important first. */
export const ISSUE_PRIORITIES = ['urgent', 'high', 'medium', 'low'] as const
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number]

export const ISSUE_PRIORITY_LABELS: Record<IssuePriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

/** Whether work on the issue is still to be finished. */
export function isOpenStatus(status: IssueStatus): boolean {
  return status !== 'done' && status !== 'canceled'
}
