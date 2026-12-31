import { CalendarClock, GitBranch, Video, type LucideIcon } from 'lucide-react'
import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import type { MilestoneKind, UpcomingDay } from '../types/dashboard.types.ts'
import { CardEmptyState } from './CardEmptyState.tsx'
import { DashboardCard } from './DashboardCard.tsx'

const MILESTONE_DISPLAY: Record<MilestoneKind, { dot: string; locationIcon: LucideIcon }> = {
  planning: { dot: 'bg-brand', locationIcon: Video },
  meeting: { dot: 'bg-emerald-500', locationIcon: Video },
  release: { dot: 'bg-amber-500', locationIcon: GitBranch },
}

const monthFormatter = new Intl.DateTimeFormat(undefined, { month: 'short' })

export function UpcomingMilestonesRail({ upcoming }: { upcoming: UpcomingDay | null }) {
  const date = upcoming && parseCalendarDate(upcoming.date)

  return (
    <DashboardCard
      title="Upcoming"
      icon={CalendarClock}
      viewAll={{ to: '/calendar', label: 'View calendar' }}
    >
      {upcoming && date ? (
        <div className="mt-4 grid grid-cols-12 gap-4">
          <time
            dateTime={upcoming.date}
            className="col-span-3 flex flex-col items-center justify-start border-r border-slate-100 pt-1 pr-2"
          >
            <span className="text-2xl leading-none font-bold text-slate-900 tabular-nums">
              {date.getDate()}
            </span>{' '}
            <span className="mt-1 text-xs font-medium text-slate-400 uppercase">
              {monthFormatter.format(date)}
            </span>
          </time>
          <ul className="col-span-9 space-y-3.5">
            {upcoming.milestones.map(({ id, kind, title, startTime, endTime, location }) => {
              const { dot, locationIcon: LocationIcon } = MILESTONE_DISPLAY[kind]
              return (
                <li key={id} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${dot}`}
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-semibold text-slate-900">{title}</p>
                    <p className="font-mono text-[11px] lg:text-[11.5px] text-slate-500">
                      {startTime} – {endTime}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] lg:text-[11.5px] text-slate-500">
                      <LocationIcon
                        className="h-3 w-3 shrink-0 text-slate-400"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="truncate">{location}</span>
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <CardEmptyState icon={CalendarClock} message="Nothing is planned for the next two weeks." />
      )}
    </DashboardCard>
  )
}
