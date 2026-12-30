import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { parseCalendarDate, toCalendarDate } from '../../../lib/calendarDate.ts'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useIssues } from '../../issue/hooks/useIssues.ts'
import { addMonths, getMonth, isValidMonth, MAX_MONTH, MIN_MONTH } from '../calendarMonth.ts'
import { MonthGrid } from '../components/MonthGrid.tsx'
import { MonthList } from '../components/MonthList.tsx'
import { groupIssuesByDay } from '../issuesByDay.ts'

const monthFormatter = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' })

/** The month and filter are kept in the address, such as /calendar?month=2027-01&show=mine. */
export function CalendarPage() {
  const { workspace } = useAccess().activeMembership
  const userId = useSessionStore((state) => state.session?.user.id)
  const { data, isError, refetch } = useIssues(workspace.id)
  const [searchParams, setSearchParams] = useSearchParams()

  const today = toCalendarDate(new Date())
  const currentMonth = getMonth(today)
  const requestedMonth = searchParams.get('month') ?? ''
  const month = isValidMonth(requestedMonth) ? requestedMonth : currentMonth
  const monthLabel = monthFormatter.format(parseCalendarDate(`${month}-01`))
  const showsOnlyMine = searchParams.get('show') === 'mine'

  const setParam = (name: 'month' | 'show', value: string | null) =>
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous)
        if (value) params.set(name, value)
        else params.delete(name)
        return params
      },
      { replace: true },
    )
  const showMonth = (next: string) => setParam('month', next === currentMonth ? null : next)

  let content: ReactNode
  let summary = ''
  if (data) {
    const issuesByDay = groupIssuesByDay(
      showsOnlyMine ? data.filter(({ assignee }) => assignee?.userId === userId) : data,
    )
    const days = [...issuesByDay.keys()].filter((date) => getMonth(date) === month).sort()
    const count = days.reduce((total, date) => total + (issuesByDay.get(date)?.length ?? 0), 0)
    summary = `${count || 'No'} ${count === 1 ? 'issue' : 'issues'} due this month`
    content = (
      <>
        <div className="hidden md:block">
          {/* Expanded days belong to one month, so they start closed in another. */}
          <MonthGrid
            key={month}
            label={monthLabel}
            month={month}
            today={today}
            issuesByDay={issuesByDay}
          />
        </div>
        <div className="md:hidden">
          <MonthList days={days} today={today} issuesByDay={issuesByDay} />
        </div>
      </>
    )
  } else if (isError) {
    content = (
      <div role="alert" className="flex items-center gap-3 text-sm text-slate-600">
        We couldn't load the calendar.
        <Button variant="outline" size="toolbar" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  } else {
    content = (
      <div role="status">
        <span className="sr-only">Loading calendar</span>
        <div className="h-96 animate-pulse rounded-xl bg-slate-100" />
      </div>
    )
  }

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Calendar</h1>
        <p className="text-sm text-slate-600">Issues in {workspace.name} on the day they are due.</p>
      </header>
      <section aria-label="Month" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite">
            <h2 className="text-sm font-semibold text-slate-900">{monthLabel}</h2>
            <p className="min-h-4 text-xs text-slate-500">{summary}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <Select
                aria-label="Issues to show"
                value={showsOnlyMine ? 'mine' : 'all'}
                onChange={(event) =>
                  setParam('show', event.target.value === 'mine' ? 'mine' : null)
                }
              >
                <option value="all">All issues</option>
                <option value="mine">Assigned to me</option>
              </Select>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                aria-label="Previous month"
                className="w-9 px-0"
                disabled={month === MIN_MONTH}
                onClick={() => showMonth(addMonths(month, -1))}
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
              <Button variant="outline" onClick={() => showMonth(currentMonth)}>
                Today
              </Button>
              <Button
                variant="outline"
                aria-label="Next month"
                className="w-9 px-0"
                disabled={month === MAX_MONTH}
                onClick={() => showMonth(addMonths(month, 1))}
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
        {content}
      </section>
    </div>
  )
}
