import { AlignLeft, FolderKanban, Hash, UsersRound } from 'lucide-react'
import { Link } from 'react-router'
import {
  GroupTable,
  GroupTableRow,
  type GroupTableColumn,
} from '../../../components/common/GroupTable.tsx'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import {
  PROJECT_STATUS_DISPLAY,
  PROJECT_STATUSES,
  type ProjectStatus,
} from '../projectStatuses.ts'
import type { Project } from '../types.ts'

const COLUMNS: GroupTableColumn[] = [
  { label: 'Key', icon: Hash, className: 'w-22' },
  { label: 'Project', icon: FolderKanban, className: 'md:w-64' },
  { label: 'Description', icon: AlignLeft, className: 'hidden md:table-cell' },
  { label: 'Members', icon: UsersRound, className: 'w-28' },
]

interface ProjectGroupListProps {
  projects: Project[]
  /** Omit when the person cannot create projects. */
  onCreateProject?: (status: ProjectStatus) => void
}

/** Projects in a collapsible table for each status. Leaves out statuses without projects. */
export function ProjectGroupList({ projects, onCreateProject }: ProjectGroupListProps) {
  return (
    <div className="space-y-6">
      {PROJECT_STATUSES.map((status) => {
        const group = projects.filter((project) => project.status === status)
        if (group.length === 0) return null
        const { label, dot } = PROJECT_STATUS_DISPLAY[status]

        return (
          <GroupTable
            key={status}
            label={label}
            markerClassName={dot}
            count={group.length}
            itemName="project"
            columns={COLUMNS}
            onAdd={onCreateProject && (() => onCreateProject(status))}
          >
            {group.map((project) => (
              <GroupTableRow
                key={project.id}
                columns={COLUMNS}
                cells={{
                  Key: <span className="font-mono text-xs text-slate-500">{project.key}</span>,
                  Project: (
                    <span className="flex items-center gap-2">
                      <ProjectBadge project={project} />
                      <Link
                        to={`/projects/${project.id}`}
                        className="min-w-0 rounded-sm font-medium break-words text-slate-900 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                      >
                        {project.name}
                      </Link>
                    </span>
                  ),
                  Description: project.description ? (
                    <span className="line-clamp-2 break-words">{project.description}</span>
                  ) : (
                    <span className="text-slate-500">None</span>
                  ),
                  Members: project.memberCount,
                }}
              />
            ))}
          </GroupTable>
        )
      })}
    </div>
  )
}
