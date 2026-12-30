import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { IssuesSection } from '../../issue/components/IssuesSection.tsx'
import { DeleteProjectDialog } from '../components/DeleteProjectDialog.tsx'
import { EditProjectDialog } from '../components/EditProjectDialog.tsx'
import { ProjectMembersSection } from '../components/ProjectMembersSection.tsx'
import { ProjectStatusBadge } from '../components/ProjectStatusBadge.tsx'
import { useProjects } from '../hooks/useProjects.ts'
import type { Project } from '../types.ts'

/** Finds the project among those of the active workspace, and covers the other states. */
export function ProjectPage() {
  const { projectId } = useParams()
  const { workspace } = useAccess().activeMembership
  const { data: projects, isError, refetch } = useProjects(workspace.id)
  const project = projects?.find(({ id }) => id === projectId)

  if (project) {
    return <ProjectContent key={project.id} workspaceId={workspace.id} project={project} />
  }
  if (projects) {
    return (
      <ProjectMessage
        title="Project not found"
        description={`This project does not exist in ${workspace.name}.`}
      >
        <Link
          to="/projects"
          className="rounded-sm text-sm font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          View all projects
        </Link>
      </ProjectMessage>
    )
  }
  if (isError) {
    return (
      <ProjectMessage
        title="We couldn't load this project"
        description="Check your connection and try again."
      >
        <Button variant="outline" size="toolbar" onClick={() => void refetch()}>
          Try again
        </Button>
      </ProjectMessage>
    )
  }
  return (
    <div role="status" className="space-y-4 p-4 md:p-5 lg:p-6">
      <span className="sr-only">Loading project</span>
      <div className="h-8 w-56 animate-pulse rounded-md bg-slate-100" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded-md bg-slate-100" />
      <div className="h-24 animate-pulse rounded-md bg-slate-100" />
    </div>
  )
}

interface ProjectMessageProps {
  title: string
  description: string
  /** What the person can do next. */
  children: ReactNode
}

function ProjectMessage({ title, description, children }: ProjectMessageProps) {
  return (
    <div className="space-y-4 p-4 md:p-5 lg:p-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600">{description}</p>
      </div>
      {children}
    </div>
  )
}

function ProjectContent({ workspaceId, project }: { workspaceId: string; project: Project }) {
  const canManage = useAccess().can('project:manage')
  const [openDialog, setOpenDialog] = useState<'edit' | 'delete' | null>(null)
  const dialogProps = { workspaceId, project, onClose: () => setOpenDialog(null) }

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <ProjectBadge project={project} size="large" />
            <h1 className="min-w-0 text-2xl font-bold tracking-tight break-words text-slate-900">
              {project.name}
            </h1>
            <span className="rounded-md border border-slate-200/60 bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
              {project.key}
            </span>
            <ProjectStatusBadge status={project.status} />
          </div>
          {project.description && (
            <p className="text-sm break-words text-slate-600">{project.description}</p>
          )}
        </div>
        {canManage && (
          <div className="flex gap-2">
            <Button variant="outline" size="toolbar" onClick={() => setOpenDialog('edit')}>
              Edit project
            </Button>
            <Button variant="outline" size="toolbar" onClick={() => setOpenDialog('delete')}>
              Delete
            </Button>
          </div>
        )}
      </header>
      <IssuesSection
        workspaceId={workspaceId}
        projectId={project.id}
        emptyMessage="No issues in this project yet."
      />
      <ProjectMembersSection workspaceId={workspaceId} project={project} canManage={canManage} />
      {canManage && openDialog === 'edit' && <EditProjectDialog {...dialogProps} />}
      {canManage && openDialog === 'delete' && <DeleteProjectDialog {...dialogProps} />}
    </div>
  )
}
