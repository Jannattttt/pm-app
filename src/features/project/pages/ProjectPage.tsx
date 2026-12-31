import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { ProjectIssues } from '../../issue/components/ProjectIssues.tsx'
import { ProjectHeader } from '../components/ProjectHeader.tsx'
import { ProjectViewTabs } from '../components/ProjectViewTabs.tsx'
import { useProjects } from '../hooks/useProjects.ts'
import { useProjectView } from '../hooks/useProjectView.ts'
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
  const { view } = useProjectView()

  return (
    <div className="space-y-4 p-4 md:p-5 lg:p-6">
      <ProjectHeader workspaceId={workspaceId} project={project} />
      <ProjectIssues
        workspaceId={workspaceId}
        projectId={project.id}
        view={view}
        tabs={<ProjectViewTabs />}
      />
    </div>
  )
}
