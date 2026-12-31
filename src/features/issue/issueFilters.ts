import { isDueSoon, isOverdue } from './dueDate.ts'
import { isOpenStatus, type IssuePriority, type IssueStatus } from './issueOptions.ts'
import type { Issue } from './types.ts'

export const UNASSIGNED = 'unassigned'

export interface IssueFilterValues {
  status: IssueStatus | 'open' | 'all'
  priority: IssuePriority | 'all'
  /** A user ID, `unassigned` or `all`. */
  assignee: string
  /** A project ID or `all`. */
  project: string
  dueDate: 'overdue' | 'soon' | 'none' | 'all'
}

export const NO_FILTERS: IssueFilterValues = {
  status: 'all',
  priority: 'all',
  assignee: 'all',
  project: 'all',
  dueDate: 'all',
}

const DUE_DATE_CHECKS: Record<IssueFilterValues['dueDate'], (issue: Issue) => boolean> = {
  all: () => true,
  overdue: isOverdue,
  soon: isDueSoon,
  none: (issue) => issue.dueDate === null,
}

export function filterIssues(issues: Issue[], filters: IssueFilterValues): Issue[] {
  const { status, priority, assignee, project, dueDate } = filters
  return issues.filter(
    (issue) =>
      (status === 'all' ||
        (status === 'open' ? isOpenStatus(issue.status) : issue.status === status)) &&
      (priority === 'all' || issue.priority === priority) &&
      (assignee === 'all' || (issue.assignee?.userId ?? UNASSIGNED) === assignee) &&
      (project === 'all' || issue.project.id === project) &&
      DUE_DATE_CHECKS[dueDate](issue),
  )
}

/** Finds issues with the given text in their ID, title or description. */
export function searchIssues(issues: Issue[], query: string): Issue[] {
  const text = query.trim().toLowerCase()
  if (!text) return issues
  return issues.filter(({ key, title, description }) =>
    [key, title, description].some((value) => value.toLowerCase().includes(text)),
  )
}
