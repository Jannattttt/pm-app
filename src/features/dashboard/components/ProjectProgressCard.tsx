import { ChevronDown, FolderKanban } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { PROJECT_STATUS_DISPLAY } from '../../project/projectStatuses.ts'
import type { DashboardScope, ProjectStatusCount } from '../types/dashboard.types.ts'
import { CardEmptyState } from './CardEmptyState.tsx'
import { DashboardCard } from './DashboardCard.tsx'

const ProjectStatusDonut = lazy(() =>
  import('./ProjectStatusDonut.tsx').then((module) => ({ default: module.ProjectStatusDonut })),
)

interface ProjectProgressCardProps {
  statuses: ProjectStatusCount[]
  scope: DashboardScope
  onSelectScope: (scope: DashboardScope) => void
  onCreateProject?: () => void
}

export function ProjectProgressCard({
  statuses,
  scope,
  onSelectScope,
  onCreateProject,
}: ProjectProgressCardProps) {
  const total = statuses.reduce((sum, { count }) => sum + count, 0)

  return (
    <DashboardCard
      title="Project Progress"
      subtitle="Overview of all projects and their current status"
      className="@container flex flex-col"
      action={
        <div className="relative shrink-0">
          <select
            aria-label="Projects to include"
            value={scope}
            onChange={(event) => onSelectScope(event.target.value as DashboardScope)}
            className="h-7 cursor-pointer appearance-none rounded-md border border-slate-200 bg-white pr-7 pl-2.5 text-xs text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:outline-none"
          >
            <option value="all">Overview</option>
            <option value="mine">My projects</option>
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>
      }
    >
      {total > 0 ? (
        // Follows the card's own width, because the donut needs 144px at every screen size.
        <div className="mt-4 grid flex-1 grid-cols-1 items-center gap-4 @min-[300px]:grid-cols-[144px_minmax(0,1fr)]">
          <div className="relative mx-auto h-36 w-36">
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900 tabular-nums">{total}</span>
              <span className="text-[11px] lg:text-[11.5px] text-slate-400">Total Projects</span>
            </div>
            <div aria-hidden="true" className="relative h-full">
              <Suspense fallback={null}>
                <ProjectStatusDonut statuses={statuses} />
              </Suspense>
            </div>
          </div>
          <ul className="space-y-2.5">
            {statuses.map(({ status, count }) => {
              const { label, dot } = PROJECT_STATUS_DISPLAY[status]
              return (
                <li key={status} className="flex items-center gap-2 text-xs">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
                  <span className="flex-1 whitespace-nowrap text-slate-600">{label}</span>{' '}
                  <span className="w-4 text-right font-semibold text-slate-900 tabular-nums">
                    {count}
                  </span>{' '}
                  <span className="w-9 text-right text-slate-400 tabular-nums">
                    {Math.round((count / total) * 100)}%
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      ) : scope === 'mine' ? (
        <CardEmptyState icon={FolderKanban} message="You are not a member of any project yet." />
      ) : (
        <CardEmptyState
          icon={FolderKanban}
          message="Create a project to follow its progress here."
          onCreateProject={onCreateProject}
        />
      )}
    </DashboardCard>
  )
}
