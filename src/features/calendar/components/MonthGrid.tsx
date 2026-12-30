import { useState } from 'react'
import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import type { Issue } from '../../issue/types.ts'
import { getMonth, getMonthWeeks } from '../calendarMonth.ts'
import type { IssuesByDay } from '../issuesByDay.ts'
import { CalendarIssueLink } from './CalendarIssueLink.tsx'

const VISIBLE_ISSUES = 3

const weekdayFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
const dayFormatter = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric' })

interface MonthGridProps {
  label: string
  /** Such as 2027-01. */
  month: string
  today: string
  issuesByDay: IssuesByDay
}

export function MonthGrid({ label, month, today, issuesByDay }: MonthGridProps) {
  const weeks = getMonthWeeks(month)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table aria-label={label} className="w-full table-fixed text-left">
        <thead className="h-10 bg-slate-50 text-xs text-slate-500">
          <tr>
            {weeks[0].map((date) => (
              <th key={date} scope="col" className="px-2 font-medium">
                {weekdayFormatter.format(parseCalendarDate(date))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/80 border-t border-slate-200/80">
          {weeks.map((week) => (
            <tr key={week[0]} className="divide-x divide-slate-200/80">
              {week.map((date) => (
                <MonthDay
                  key={date}
                  date={date}
                  isToday={date === today}
                  isInMonth={getMonth(date) === month}
                  issues={issuesByDay.get(date) ?? []}
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface MonthDayProps {
  date: string
  isToday: boolean
  isInMonth: boolean
  issues: Issue[]
}

function MonthDay({ date, isToday, isInMonth, issues }: MonthDayProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const day = parseCalendarDate(date)
  const hiddenCount = issues.length - VISIBLE_ISSUES
  let numberClasses = isInMonth ? 'text-slate-700' : 'text-slate-500'
  if (isToday) numberClasses = 'bg-brand text-white'

  return (
    <td
      aria-current={isToday ? 'date' : undefined}
      className={`h-28 p-1.5 align-top ${isInMonth ? '' : 'bg-slate-50'}`}
    >
      <time
        dateTime={date}
        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${numberClasses}`}
      >
        {day.getDate()}
      </time>
      {issues.length > 0 && (
        <ul className="mt-1 space-y-1">
          {(isExpanded ? issues : issues.slice(0, VISIBLE_ISSUES)).map((issue) => (
            <li key={issue.id}>
              <CalendarIssueLink issue={issue} />
            </li>
          ))}
        </ul>
      )}
      {hiddenCount > 0 && (
        <button
          type="button"
          aria-expanded={isExpanded}
          aria-label={`${isExpanded ? 'Show fewer' : `Show ${hiddenCount} more`} on ${dayFormatter.format(day)}`}
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-1 rounded-sm px-1.5 text-xs font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          {isExpanded ? 'Show fewer' : `${hiddenCount} more`}
        </button>
      )}
    </td>
  )
}
