import { FolderGit2 } from 'lucide-react'
import type { RecentProject } from '../types/dashboard.types.ts'
import { CardEmptyState } from './CardEmptyState.tsx'
import { DashboardCard } from './DashboardCard.tsx'
import { ProjectMiniCard } from './ProjectMiniCard.tsx'

interface RecentProjectsRowProps {
  projects: RecentProject[]
  onCreateProject?: () => void
}

export function RecentProjectsRow({ projects, onCreateProject }: RecentProjectsRowProps) {
  return (
    <DashboardCard
      title="Recent Projects"
      icon={FolderGit2}
      viewAll={{ to: '/projects', label: 'View all projects', tone: 'brand' }}
    >
      {projects.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {projects.map((project) => (
            <ProjectMiniCard key={project.id} project={project} />
          ))}
        </ul>
      ) : (
        <CardEmptyState
          icon={FolderGit2}
          message="This workspace has no projects yet."
          onCreateProject={onCreateProject}
        />
      )}
    </DashboardCard>
  )
}
