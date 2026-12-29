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
}

export const NO_FILTERS: IssueFilterValues = {
  status: 'all',
  priority: 'all',
  assignee: 'all',
  project: 'all',
}

export function filterIssues(issues: Issue[], filters: IssueFilterValues): Issue[] {
  const { status, priority, assignee, project } = filters
  return issues.filter(
    (issue) =>
      (status === 'all' ||
        (status === 'open' ? isOpenStatus(issue.status) : issue.status === status)) &&
      (priority === 'all' || issue.priority === priority) &&
      (assignee === 'all' || (issue.assignee?.userId ?? UNASSIGNED) === assignee) &&
      (project === 'all' || issue.project.id === project),
  )
}
