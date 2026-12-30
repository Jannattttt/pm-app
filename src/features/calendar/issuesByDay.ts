import { ISSUE_PRIORITIES, isOpenStatus } from '../issue/issueOptions.ts'
import type { Issue } from '../issue/types.ts'

/** Issues by their due date. */
export type IssuesByDay = ReadonlyMap<string, Issue[]>

/** Open issues come first, then the most important. Canceled ones no longer need a day. */
export function groupIssuesByDay(issues: Issue[]): IssuesByDay {
  const issuesByDay = new Map<string, Issue[]>()
  const sorted = [...issues].sort(
    (a, b) =>
      Number(isOpenStatus(b.status)) - Number(isOpenStatus(a.status)) ||
      ISSUE_PRIORITIES.indexOf(a.priority) - ISSUE_PRIORITIES.indexOf(b.priority),
  )
  for (const issue of sorted) {
    if (issue.dueDate === null || issue.status === 'canceled') continue
    issuesByDay.set(issue.dueDate, [...(issuesByDay.get(issue.dueDate) ?? []), issue])
  }
  return issuesByDay
}
