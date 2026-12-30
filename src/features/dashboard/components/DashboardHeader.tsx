import { Calendar } from 'lucide-react'
import { parseCalendarDate, toCalendarDate } from '../../../lib/calendarDate.ts'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning,'
  return hour < 18 ? 'Good afternoon,' : 'Good evening,'
}

interface DashboardHeaderProps {
  fullName: string
  /** Calendar date, such as 2026-12-30. */
  selectedDate: string
  onSelectDate: (date: string) => void
}

export function DashboardHeader({ fullName, selectedDate, onSelectDate }: DashboardHeaderProps) {
  const now = new Date()

  return (
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <h1>
          <span className="block text-sm font-medium text-slate-500">
            {getGreeting(now.getHours())}
          </span>{' '}
          <span className="block text-2xl font-bold tracking-tight break-words text-slate-900">
            {fullName.trim().split(/\s+/)[0]}!
          </span>
        </h1>
        <p className="mt-0.5 text-sm text-slate-600">
          Here's what's happening across your engineering projects today.
        </p>
      </div>
      <div className="relative inline-flex h-8 shrink-0 items-center gap-2 self-start rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors focus-within:ring-2 focus-within:ring-brand/30 hover:bg-slate-50 sm:self-auto">
        <Calendar className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} aria-hidden="true" />
        <span aria-hidden="true">{dateFormatter.format(parseCalendarDate(selectedDate))}</span>
        {/* Invisible on top of the pill, so the browser's own date picker opens from it. */}
        <input
          type="date"
          aria-label="Dashboard date"
          value={selectedDate}
          // Clearing the field goes back to today.
          onChange={(event) => onSelectDate(event.target.value || toCalendarDate(now))}
          onClick={(event) => event.currentTarget.showPicker?.()}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </header>
  )
}
