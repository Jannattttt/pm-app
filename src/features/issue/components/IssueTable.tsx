import { Link } from 'react-router'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { useIssueLink } from '../hooks/useIssueLink.ts'
import type { Issue } from '../types.ts'
import { IssuePriorityBadge, IssueStatusBadge, IssueTypeLabel } from './IssueBadges.tsx'
import { IssueDueDate } from './IssueDueDate.tsx'

/** Issues in one flat table, for search results. */
export function IssueTable({ issues }: { issues: Issue[] }) {
  const { linkTo } = useIssueLink()

  return (
    <DataTable
      label="Issues"
      columns={[
        'ID',
        'Title',
        'Status',
        'Priority',
        'Type',
        'Assignee',
        'Due date',
        'Project',
      ]}
    >
      {issues.map((issue) => (
        <tr key={issue.id} className="h-12 hover:bg-slate-50">
          <td className="px-4 py-2 font-mono text-xs whitespace-nowrap text-slate-500">
            {issue.key}
          </td>
          <td className="min-w-64 px-4 py-2">
            <Link
              to={linkTo(issue.key)}
              className="rounded-sm font-medium break-words text-slate-900 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
            >
              {issue.title}
            </Link>
          </td>
          <td className="px-4 py-2">
            <IssueStatusBadge status={issue.status} />
          </td>
          <td className="px-4 py-2">
            <IssuePriorityBadge priority={issue.priority} />
          </td>
          <td className="px-4 py-2">
            <IssueTypeLabel type={issue.type} />
          </td>
          <td className="px-4 py-2 whitespace-nowrap">
            {issue.assignee?.fullName ?? <span className="text-slate-500">Unassigned</span>}
          </td>
          <td className="px-4 py-2 whitespace-nowrap">
            <IssueDueDate issue={issue} />
          </td>
          <td className="px-4 py-2">
            <span className="flex items-center gap-2 whitespace-nowrap">
              <ProjectBadge project={issue.project} />
              {issue.project.name}
            </span>
          </td>
        </tr>
      ))}
    </DataTable>
  )
}
