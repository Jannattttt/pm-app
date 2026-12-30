import type { ProjectStatus } from './types/dashboard.types.ts'

/** Used by the donut, its breakdown and the project cards, so a status always looks the same. */
export const PROJECT_STATUS_DISPLAY: Record<
  ProjectStatus,
  { label: string; color: string; dot: string; badge: string }
> = {
  in_progress: {
    label: 'In Progress',
    color: 'var(--color-brand)',
    dot: 'bg-brand',
    badge: 'bg-brand/10 text-brand',
  },
  completed: {
    label: 'Completed',
    color: '#10b981',
    dot: 'bg-[#10b981]',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  on_hold: {
    label: 'On Hold',
    color: '#f59e0b',
    dot: 'bg-[#f59e0b]',
    badge: 'bg-amber-50 text-amber-700',
  },
  planning: {
    label: 'Planning',
    color: '#94a3b8',
    dot: 'bg-[#94a3b8]',
    badge: 'bg-slate-100 text-slate-700',
  },
}
