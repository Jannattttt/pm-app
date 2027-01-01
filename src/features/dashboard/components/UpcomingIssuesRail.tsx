import { CalendarClock } from 'lucide-react'
import { Link } from 'react-router'
import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import { PROJECT_COLOR_CLASSES } from '../../../lib/projectColors.ts'
import { useIssueLink } from '../../issue/hooks/useIssueLink.ts'
import type { UpcomingDay } from '../types/dashboard.types.ts'
import { CardEmptyState } from './CardEmptyState.tsx'
import { DashboardCard } from './DashboardCard.tsx'

const monthFormatter = new Intl.DateTimeFormat(undefined, { month: 'short' })

/** Open issues by the day they are due. Each one opens in the drawer. */
export function UpcomingIssuesRail({ upcoming }: { upcoming: UpcomingDay[] }) {
  const { linkTo } = useIssueLink()

  return (
    <DashboardCard
      title="Upcoming"
      icon={CalendarClock}
      viewAll={{ to: '/calendar', label: 'View calendar' }}
    >
      {upcoming.length > 0 ? (
        <ul className="mt-4 space-y-4">
          {upcoming.map(({ date, issues }) => (
            <li key={date} className="grid grid-cols-12 gap-4">
              <time
                dateTime={date}
                className="col-span-3 flex flex-col items-center justify-start border-r border-slate-100 pt-1 pr-2"
              >
                <span className="text-2xl leading-none font-bold text-slate-900 tabular-nums">
                  {parseCalendarDate(date).getDate()}
                </span>{' '}
                <span className="mt-1 text-xs font-medium text-slate-400 uppercase">
                  {monthFormatter.format(parseCalendarDate(date))}
                </span>
              </time>
              <ul className="col-span-9 space-y-3.5 self-center">
                {issues.map(({ id, key, title, project }) => (
                  <li key={id} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-[5px] h-1.5 w-1.5 shrink-0 rounded-full ${PROJECT_COLOR_CLASSES[project.color]}`}
                    />
                    <div className="min-w-0 space-y-0.5">
                      <Link
                        to={linkTo(key)}
                        className="line-clamp-2 rounded-sm text-xs font-semibold text-slate-900 hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none"
                      >
                        {title}
                      </Link>
                      <p className="truncate text-[11px] text-slate-500 lg:text-[11.5px]">
                        <span className="font-mono">{key}</span> in {project.name}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <CardEmptyState icon={CalendarClock} message="No open issues are due in these two weeks." />
      )}
    </DashboardCard>
  )
}
