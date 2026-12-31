import { List, SquareKanban, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { useProjectView, type ProjectView } from '../hooks/useProjectView.ts'

const VIEWS: { view: ProjectView; label: string; icon: LucideIcon }[] = [
  { view: 'kanban', label: 'Kanban', icon: SquareKanban },
  { view: 'list', label: 'List', icon: List },
]

/** Switches between the ways to look at a project's issues. */
export function ProjectViewTabs() {
  const { view: currentView, linkToView } = useProjectView()

  return (
    <nav aria-label="Project views" className="flex gap-2">
      {VIEWS.map(({ view, label, icon: Icon }) => {
        const isCurrent = view === currentView
        return (
          <Link
            key={view}
            to={linkToView(view)}
            replace
            aria-current={isCurrent ? 'page' : undefined}
            // Overlaps the border below, so the current view's line replaces it.
            className={`-mb-px flex h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors focus-visible:rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
              isCurrent
                ? 'border-brand text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Icon
              className={`h-4 w-4 ${isCurrent ? 'text-brand' : ''}`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
