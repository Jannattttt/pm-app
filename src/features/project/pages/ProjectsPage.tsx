import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { CreateProjectDialog } from '../components/CreateProjectDialog.tsx'
import { ProjectStatusBadge } from '../components/ProjectStatusBadge.tsx'
import { useProjects } from '../hooks/useProjects.ts'

export function ProjectsPage() {
  const { can, activeMembership } = useAccess()
  const { workspace } = activeMembership
  const [isCreating, setIsCreating] = useState(false)
  const canCreate = can('project:create')

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Projects</h1>
          <p className="text-sm text-slate-600">Everything {workspace.name} is working on.</p>
        </div>
        {canCreate && (
          <Button size="toolbar" onClick={() => setIsCreating(true)}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            New project
          </Button>
        )}
      </header>
      <QuerySection
        title="All projects"
        query={useProjects(workspace.id)}
        emptyMessage={
          canCreate
            ? 'No projects yet. Create the first one to start planning work.'
            : 'No projects yet.'
        }
      >
        {(projects) => (
          <DataTable label="Projects" columns={['Project', 'Status', 'Key', 'Members']}>
            {projects.map((project) => (
              <tr key={project.id} className="h-12 hover:bg-slate-50">
                <td className="min-w-56 px-4 py-2">
                  <div className="flex items-center gap-3">
                    <ProjectBadge project={project} />
                    <div className="min-w-0">
                      <Link
                        to={`/projects/${project.id}`}
                        className="rounded-sm font-medium text-slate-900 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                      >
                        {project.name}
                      </Link>
                      {project.description && (
                        <p className="text-xs text-slate-500">{project.description}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2">
                  <ProjectStatusBadge status={project.status} />
                </td>
                <td className="px-4 py-2 font-mono text-xs">{project.key}</td>
                <td className="px-4 py-2">{project.memberCount}</td>
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>
      {canCreate && isCreating && (
        <CreateProjectDialog workspaceId={workspace.id} onClose={() => setIsCreating(false)} />
      )}
    </div>
  )
}
