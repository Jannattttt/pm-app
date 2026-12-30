import { CheckCircle2, FolderKanban, Users, Zap, type LucideIcon } from 'lucide-react'
import type { Kpi, KpiId } from '../types/dashboard.types.ts'

const KPI_DISPLAY: Record<KpiId, { label: string; icon: LucideIcon; badge: string }> = {
  projects: { label: 'Total Projects', icon: FolderKanban, badge: 'bg-brand/10 text-brand' },
  issuesCompleted: {
    label: 'Issues Completed',
    icon: CheckCircle2,
    badge: 'bg-purple-50 text-purple-600',
  },
  activeSprintIssues: {
    label: 'Active Sprint Issues',
    icon: Zap,
    badge: 'bg-amber-50 text-amber-600',
  },
  teamMembers: { label: 'Team Members', icon: Users, badge: 'bg-indigo-50 text-indigo-600' },
}

export function KpiSummaryGrid({ kpis }: { kpis: Kpi[] }) {
  return (
    <section
      aria-label="Summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {kpis.map(({ id, value, trend }) => {
        const { label, icon: Icon, badge } = KPI_DISPLAY[id]
        const isUp = trend.direction === 'up'
        return (
          <article
            key={id}
            aria-label={label}
            className="flex flex-col justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${badge}`}>
              <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {value.toLocaleString()}
            </p>
            <p className={`text-xs font-medium ${isUp ? 'text-emerald-600' : 'text-slate-400'}`}>
              <span aria-hidden="true">{isUp ? '↑' : '→'}</span> {trend.label}
            </p>
          </article>
        )
      })}
    </section>
  )
}
