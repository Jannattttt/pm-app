import { CheckCircle2, Plus, RefreshCw, Zap, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { formatTimeAgo } from '../../../lib/formatTimeAgo.ts'
import { useIssueLink } from '../../issue/hooks/useIssueLink.ts'
import type { ActivityItem, ActivityKind } from '../types/dashboard.types.ts'
import { CardEmptyState } from './CardEmptyState.tsx'
import { DashboardCard } from './DashboardCard.tsx'

const ACTIVITY_DISPLAY: Record<ActivityKind, { title: string; icon: LucideIcon; badge: string }> = {
  issue_created: { title: 'Issue created', icon: Plus, badge: 'bg-brand/10 text-brand' },
  issue_updated: { title: 'Issue updated', icon: RefreshCw, badge: 'bg-amber-50 text-amber-600' },
  issue_completed: {
    title: 'Issue completed',
    icon: CheckCircle2,
    badge: 'bg-emerald-50 text-emerald-600',
  },
}

/** Each item opens its issue in the drawer. */
export function RecentActivityRail({ activity }: { activity: ActivityItem[] }) {
  const { linkTo } = useIssueLink()

  return (
    <DashboardCard
      title="Recent Activity"
      icon={Zap}
      viewAll={{ to: '/issues', label: 'View all issues' }}
    >
      {activity.length > 0 ? (
        <ul className="mt-4 divide-y divide-slate-100">
          {activity.map(({ id, kind, issueKey, issueTitle, occurredAt }) => {
            const { title, icon: Icon, badge } = ACTIVITY_DISPLAY[kind]
            return (
              <li key={id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${badge}`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900">{title}</p>
                  <Link
                    to={linkTo(issueKey)}
                    className="block truncate rounded-sm text-[11px] lg:text-[11.5px] text-slate-500 hover:text-brand hover:underline focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none"
                  >
                    {issueKey}: {issueTitle}
                  </Link>
                </div>
                <time
                  dateTime={occurredAt}
                  className="shrink-0 text-[11px] lg:text-[11.5px] text-slate-400 tabular-nums"
                >
                  {formatTimeAgo(occurredAt)}
                </time>
              </li>
            )
          })}
        </ul>
      ) : (
        <CardEmptyState icon={Zap} message="Changes to issues will appear here." />
      )}
    </DashboardCard>
  )
}
