import { Plus } from 'lucide-react'
import { useState } from 'react'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { CreateProjectDialog } from '../components/CreateProjectDialog.tsx'
import { ProjectGroupList } from '../components/ProjectGroupList.tsx'
import { useProjects } from '../hooks/useProjects.ts'
import type { ProjectStatus } from '../projectStatuses.ts'

export function ProjectsPage() {
  const { can, activeMembership } = useAccess()
  const { workspace } = activeMembership
  /** The status of the project being created. */
  const [newProjectStatus, setNewProjectStatus] = useState<ProjectStatus | null>(null)
  const canCreate = can('project:create')

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Projects</h1>
          <p className="text-sm text-slate-600">Everything {workspace.name} is working on.</p>
        </div>
        {canCreate && (
          <Button size="toolbar" onClick={() => setNewProjectStatus('planning')}>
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
          <ProjectGroupList
            projects={projects}
            onCreateProject={canCreate ? setNewProjectStatus : undefined}
          />
        )}
      </QuerySection>
      {canCreate && newProjectStatus && (
        <CreateProjectDialog
          workspaceId={workspace.id}
          defaultStatus={newProjectStatus}
          onClose={() => setNewProjectStatus(null)}
        />
      )}
    </div>
  )
}
