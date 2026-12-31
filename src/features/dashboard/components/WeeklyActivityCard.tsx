import { Activity } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import type { DailyActivity } from '../types/dashboard.types.ts'
import { CardEmptyState } from './CardEmptyState.tsx'
import { DashboardCard } from './DashboardCard.tsx'

const WeeklyActivityChart = lazy(() =>
  import('./WeeklyActivityChart.tsx').then((module) => ({ default: module.WeeklyActivityChart })),
)

const dayFormatter = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
const fullDateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
})

export function WeeklyActivityCard({ activity }: { activity: DailyActivity[] }) {
  const hasActivity = activity.some(({ count }) => count > 0)
  const bars = activity.map(({ date, count }) => {
    const parsedDate = parseCalendarDate(date)
    return {
      day: dayFormatter.format(parsedDate),
      fullDate: fullDateFormatter.format(parsedDate),
      count,
    }
  })

  return (
    <DashboardCard
      title="Weekly Activity"
      icon={Activity}
      className="flex flex-col justify-between gap-4"
    >
      {hasActivity ? (
        <>
          <div aria-hidden="true">
            <div className="h-50 lg:h-[210px]">
              <Suspense
                fallback={<div className="h-full animate-pulse rounded-md bg-slate-100" />}
              >
                <WeeklyActivityChart bars={bars} />
              </Suspense>
            </div>
          </div>
          {/* The same numbers for screen readers. */}
          <div className="sr-only">
            <table aria-label="Issue and commit activity by day">
              <thead>
                <tr>
                  <th scope="col">Day</th>
                  <th scope="col">Updates</th>
                </tr>
              </thead>
              <tbody>
                {bars.map(({ fullDate, count }) => (
                  <tr key={fullDate}>
                    <th scope="row">{fullDate}</th>
                    <td>{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <CardEmptyState icon={Activity} message="Nothing happened in this week." />
      )}
    </DashboardCard>
  )
}
