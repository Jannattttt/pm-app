import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import type { IssuesByDay } from '../issuesByDay.ts'
import { CalendarIssueLink } from './CalendarIssueLink.tsx'

const dayFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
})

interface MonthListProps {
  /** The month's days that have issues, in order. */
  days: string[]
  today: string
  issuesByDay: IssuesByDay
}

/** Replaces the grid on narrow screens. */
export function MonthList({ days, today, issuesByDay }: MonthListProps) {
  return (
    <ol aria-label="Days with issues" className="space-y-6">
      {days.map((date) => (
        <li key={date} className="space-y-2">
          <h3 className="text-xs font-medium text-slate-700">
            <time dateTime={date}>{dayFormatter.format(parseCalendarDate(date))}</time>
            {date === today && <span className="ml-2 text-brand">Today</span>}
          </h3>
          <ul className="space-y-2">
            {issuesByDay.get(date)?.map((issue) => (
              <li key={issue.id}>
                <CalendarIssueLink issue={issue} isDetailed />
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
