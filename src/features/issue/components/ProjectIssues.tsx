import { ListFilter, ListTodo, Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useIssues } from '../hooks/useIssues.ts'
import { filterIssues, NO_FILTERS, searchIssues } from '../issueFilters.ts'
import { CreateIssueDialog } from './CreateIssueDialog.tsx'
import { IssueFilters } from './IssueFilters.tsx'
import { IssueGroups } from './IssueGroups.tsx'

interface ProjectIssuesProps {
  workspaceId: string
  projectId: string
  view: 'kanban' | 'list'
  /** Shown at the start of the toolbar, to switch the view. */
  tabs: ReactNode
}

/** A project's issues by status, as a list or a board. Both share the search and filters. */
export function ProjectIssues({ workspaceId, projectId, view, tabs }: ProjectIssuesProps) {
  const canEdit = useAccess().can('issue:create')
  const { data } = useIssues(workspaceId)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [areFiltersShown, setAreFiltersShown] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  const issues = data?.filter(({ project }) => project.id === projectId)
  const activeFilterCount = Object.values(filters).filter((value) => value !== 'all').length

  return (
    <div className="relative space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-slate-200/80">
        {tabs}
        <div className="flex w-full items-center gap-2 pb-3 sm:w-auto sm:pb-0">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label="Search this project's issues"
              placeholder="Search issues"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9"
            />
          </div>
          <Button
            variant="outline"
            aria-label={activeFilterCount > 0 ? `Filter, ${activeFilterCount} active` : undefined}
            aria-expanded={areFiltersShown}
            onClick={() => setAreFiltersShown(!areFiltersShown)}
          >
            <ListFilter className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Filter
            {activeFilterCount > 0 && (
              <span className="rounded-md bg-brand/10 px-1.5 text-brand">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>
      </div>
      {areFiltersShown && (
        <IssueFilters
          workspaceId={workspaceId}
          filters={filters}
          showAssignee
          showProject={false}
          onChange={setFilters}
          onClear={activeFilterCount > 0 ? () => setFilters(NO_FILTERS) : undefined}
        />
      )}
      {issues?.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <ListTodo className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
          <p className="text-sm text-slate-600">No issues in this project yet.</p>
          {canEdit && (
            <Button onClick={() => setIsCreating(true)}>Create the first issue</Button>
          )}
        </div>
      ) : (
        <IssueGroups
          workspaceId={workspaceId}
          projectId={projectId}
          view={view}
          isTitleHidden
          issues={issues && searchIssues(filterIssues(issues, filters), search)}
          emptyMessage="No issues match your search and filters."
        />
      )}
      {isCreating && (
        <CreateIssueDialog
          workspaceId={workspaceId}
          defaultProjectId={projectId}
          onClose={() => setIsCreating(false)}
        />
      )}
    </div>
  )
}
