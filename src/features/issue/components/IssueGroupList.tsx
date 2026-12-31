import {
  AlignLeft,
  CalendarDays,
  CircleDot,
  Flag,
  FolderKanban,
  Hash,
  Shapes,
  UserRound,
} from 'lucide-react'
import { Link } from 'react-router'
import {
  GroupTable,
  GroupTableRow,
  type GroupTableColumn,
} from '../../../components/common/GroupTable.tsx'
import { ProjectBadge } from '../../../components/common/ProjectBadge.tsx'
import { useIssueLink } from '../hooks/useIssueLink.ts'
import { ISSUE_STATUS_LABELS, ISSUE_STATUSES } from '../issueOptions.ts'
import type { Issue } from '../types.ts'
import { IssueAssignee } from './IssueAssignee.tsx'
import { IssuePriorityBadge, IssueTypeLabel } from './IssueBadges.tsx'
import { IssueDueDate } from './IssueDueDate.tsx'
import { STATUS_MARKER_CLASSES, type IssueViewProps } from './issueView.ts'
import { MoveIssueSelect } from './MoveIssueSelect.tsx'

const DESCRIPTION: GroupTableColumn = {
  label: 'Description',
  icon: AlignLeft,
  className: 'hidden min-[1360px]:table-cell',
}
const PROJECT: GroupTableColumn = {
  label: 'Project',
  icon: FolderKanban,
  className: 'hidden w-44 min-[1180px]:table-cell',
}

/** Smaller screens leave out some columns. A list with several projects needs room for them. */
const getColumns = (showProject: boolean): GroupTableColumn[] => [
  { label: 'ID', icon: Hash, className: 'w-22' },
  { label: 'Title', icon: CircleDot, className: '' },
  showProject ? PROJECT : DESCRIPTION,
  { label: 'Due date', icon: CalendarDays, className: 'hidden w-42 md:table-cell' },
  { label: 'Type', icon: Shapes, className: 'hidden w-28 xl:table-cell' },
  { label: 'Assignee', icon: UserRound, className: 'hidden w-28 md:table-cell' },
  { label: 'Priority', icon: Flag, className: 'hidden w-28 md:table-cell' },
]

interface IssueGroupListProps extends IssueViewProps {
  /** For lists with issues from several projects. */
  showProject: boolean
}

/** Issues in a collapsible table for each status. Leaves out statuses without issues. */
export function IssueGroupList({
  issues,
  showProject,
  isMoving,
  onMove,
  onCreateIssue,
}: IssueGroupListProps) {
  const { linkTo } = useIssueLink()
  const columns = getColumns(showProject)

  const renderCells = (issue: Issue) => ({
    ID: <span className="font-mono text-xs whitespace-nowrap text-slate-500">{issue.key}</span>,
    Title: (
      <>
        <Link
          to={linkTo(issue.key)}
          className="inline-block rounded-sm font-medium break-words text-slate-900 hover:text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          {issue.title}
        </Link>
        {/* The details whose columns do not fit. */}
        {showProject && (
          <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 min-[1180px]:hidden">
            <ProjectBadge project={issue.project} />
            <span className="truncate">{issue.project.name}</span>
          </span>
        )}
        <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs md:hidden">
          <IssuePriorityBadge priority={issue.priority} />
          {issue.dueDate && <IssueDueDate issue={issue} />}
        </span>
      </>
    ),
    Description: issue.description ? (
      <span className="line-clamp-2 break-words">{issue.description}</span>
    ) : (
      <span className="text-slate-500">None</span>
    ),
    Project: (
      <span className="flex items-center gap-2">
        <ProjectBadge project={issue.project} />
        <span title={issue.project.name} className="truncate">
          {issue.project.name}
        </span>
      </span>
    ),
    'Due date': (
      <span className="whitespace-nowrap">
        <IssueDueDate issue={issue} />
      </span>
    ),
    Type: <IssueTypeLabel type={issue.type} />,
    Assignee: <IssueAssignee assignee={issue.assignee} />,
    Priority: <IssuePriorityBadge priority={issue.priority} />,
  })

  return (
    <div className="space-y-6">
      {ISSUE_STATUSES.map((status) => {
        const group = issues.filter((issue) => issue.status === status)
        if (group.length === 0) return null

        return (
          <GroupTable
            key={status}
            label={ISSUE_STATUS_LABELS[status]}
            markerClassName={STATUS_MARKER_CLASSES[status]}
            count={group.length}
            itemName="issue"
            columns={columns}
            hasActions={Boolean(onMove)}
            onAdd={onCreateIssue && (() => onCreateIssue(status))}
          >
            {group.map((issue) => (
              <GroupTableRow
                key={issue.id}
                columns={columns}
                cells={renderCells(issue)}
                action={
                  onMove && (
                    <MoveIssueSelect
                      issue={issue}
                      disabled={isMoving}
                      onMove={(newStatus) => onMove(issue, newStatus)}
                    />
                  )
                }
              />
            ))}
          </GroupTable>
        )
      })}
    </div>
  )
}
