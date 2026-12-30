import { CircleAlert } from 'lucide-react'
import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import { isOverdue } from '../dueDate.ts'
import type { Issue } from '../types.ts'

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

/** The due date as text, marked when the issue is overdue. */
export function IssueDueDate({ issue }: { issue: Pick<Issue, 'status' | 'dueDate'> }) {
  if (!issue.dueDate) return <span className="text-slate-500">None</span>
  const date = (
    <time dateTime={issue.dueDate}>{dateFormatter.format(parseCalendarDate(issue.dueDate))}</time>
  )
  if (!isOverdue(issue)) return date

  return (
    <span title="Overdue" className="inline-flex items-center gap-1.5 text-rose-600">
      <CircleAlert className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="sr-only">Overdue:</span>
      {date}
    </span>
  )
}
