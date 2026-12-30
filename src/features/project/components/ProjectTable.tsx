import { Link } from 'react-router'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import type { Project } from '../types.ts'
import { ProjectStatusBadge } from './ProjectStatusBadge.tsx'

export function ProjectTable({ projects }: { projects: Project[] }) {
  return (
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
  )
}
