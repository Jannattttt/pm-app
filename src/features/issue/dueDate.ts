import { addDays, toCalendarDate } from '../../lib/calendarDate.ts'
import { isOpenStatus } from './issueOptions.ts'
import type { Issue } from './types.ts'

/** Rules out half-typed years, such as 0202. */
export const MIN_DUE_DATE = '2000-01-01'
export const MAX_DUE_DATE = '2099-12-31'

export const DUE_DATE_ERROR = 'Enter a complete date between 2000 and 2099'

type DueIssue = Pick<Issue, 'status' | 'dueDate'>

/** Finished issues are never overdue. An issue due today is not overdue yet. */
export function isOverdue({ status, dueDate }: DueIssue): boolean {
  return dueDate !== null && isOpenStatus(status) && dueDate < toCalendarDate(new Date())
}

/** Whether an open issue is due today or in the 7 days after it. */
export function isDueSoon({ status, dueDate }: DueIssue): boolean {
  if (dueDate === null || !isOpenStatus(status)) return false
  const today = toCalendarDate(new Date())
  return dueDate >= today && dueDate <= addDays(today, 7)
}
