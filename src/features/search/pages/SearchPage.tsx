import { Search, SearchX, type LucideIcon } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { IssueTable } from '../../issue/components/IssueTable.tsx'
import { ProjectTable } from '../../project/components/ProjectTable.tsx'
import { useSearch } from '../hooks/useSearch.ts'

export function SearchPage() {
  const { workspace } = useAccess().activeMembership
  const query = useSearchParams()[0].get('q')?.trim() ?? ''
  const { data, isError, refetch } = useSearch(workspace.id, query)
  const count = data && data.projects.length + data.issues.length

  let summary = `Find issues and projects in ${workspace.name}.`
  if (count !== undefined) {
    summary = `${count} ${count === 1 ? 'result' : 'results'} for "${query}" in ${workspace.name}.`
  } else if (query) {
    summary = `Results for "${query}" in ${workspace.name}.`
  }

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Search</h1>
        <p aria-live="polite" className="text-sm break-words text-slate-600">
          {summary}
        </p>
      </header>
      {!query && (
        <SearchMessage
          icon={Search}
          title="What are you looking for?"
          hint="Use the search field at the top to find an ID, a title or words from a description."
        />
      )}
      {query && !data && (
        <QuerySection
          title="Results"
          query={{ data: undefined, isError, refetch }}
          emptyMessage=""
        >
          {() => null}
        </QuerySection>
      )}
      {count === 0 && (
        <SearchMessage
          icon={SearchX}
          title="Nothing matches your search"
          hint="Check the spelling or try fewer words. Results contain every word you enter."
        />
      )}
      {data && data.projects.length > 0 && (
        <QuerySection
          title="Projects"
          query={{ data: data.projects, isError, refetch }}
          emptyMessage=""
        >
          {(projects) => <ProjectTable projects={projects} />}
        </QuerySection>
      )}
      {data && data.issues.length > 0 && (
        <QuerySection title="Issues" query={{ data: data.issues, isError, refetch }} emptyMessage="">
          {(issues) => <IssueTable issues={issues} />}
        </QuerySection>
      )}
    </div>
  )
}

interface SearchMessageProps {
  icon: LucideIcon
  title: string
  hint: string
}

function SearchMessage({ icon: Icon, title, hint }: SearchMessageProps) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <Icon className="h-8 w-8 text-slate-300" strokeWidth={1.75} aria-hidden="true" />
      <p className="text-sm font-medium text-slate-900">{title}</p>
      <p className="max-w-sm text-sm text-slate-600">{hint}</p>
    </div>
  )
}
