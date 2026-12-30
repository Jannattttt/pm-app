import type { ReactNode } from 'react'
import { useProjectMembers } from '../../project/hooks/useProjects.ts'
import {
  ISSUE_PRIORITIES,
  ISSUE_PRIORITY_LABELS,
  ISSUE_STATUS_LABELS,
  ISSUE_STATUSES,
  ISSUE_TYPE_LABELS,
  ISSUE_TYPES,
  type IssuePriority,
  type IssueStatus,
  type IssueType,
} from '../issueOptions.ts'
import type { Issue } from '../types.ts'
import { IssuePriorityBadge, IssueStatusBadge, IssueTypeLabel } from './IssueBadges.tsx'
import { IssueDueDate } from './IssueDueDate.tsx'
import { IssueDueDateField } from './IssueDueDateField.tsx'
import { IssuePropertySelect } from './IssuePropertySelect.tsx'
import { LabelOptions } from './LabelOptions.tsx'

interface IssuePropertiesProps {
  workspaceId: string
  issue: Issue
}

/** Status, priority, type, assignee and due date as fields that save on their own. */
export function EditableIssueProperties({ workspaceId, issue }: IssuePropertiesProps) {
  const { data: members = [] } = useProjectMembers(workspaceId, issue.project.id)
  const { assignee } = issue
  // Someone who has left the project, or whose name is still loading, stays listed.
  const isAssigneeMissing = assignee && !members.some(({ userId }) => userId === assignee.userId)
  const fieldProps = { workspaceId, issueId: issue.id }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <IssuePropertySelect
        {...fieldProps}
        label="Status"
        value={issue.status}
        toChanges={(value) => ({ status: value as IssueStatus })}
      >
        <LabelOptions values={ISSUE_STATUSES} labels={ISSUE_STATUS_LABELS} />
      </IssuePropertySelect>
      <IssuePropertySelect
        {...fieldProps}
        label="Priority"
        value={issue.priority}
        toChanges={(value) => ({ priority: value as IssuePriority })}
      >
        <LabelOptions values={ISSUE_PRIORITIES} labels={ISSUE_PRIORITY_LABELS} />
      </IssuePropertySelect>
      <IssuePropertySelect
        {...fieldProps}
        label="Type"
        value={issue.type}
        toChanges={(value) => ({ type: value as IssueType })}
      >
        <LabelOptions values={ISSUE_TYPES} labels={ISSUE_TYPE_LABELS} />
      </IssuePropertySelect>
      <IssuePropertySelect
        {...fieldProps}
        label="Assignee"
        value={assignee?.userId ?? ''}
        toChanges={(value) => ({ assigneeId: value || null })}
      >
        <option value="">Unassigned</option>
        {isAssigneeMissing && <option value={assignee.userId}>{assignee.fullName}</option>}
        {members.map(({ userId, fullName }) => (
          <option key={userId} value={userId}>
            {fullName}
          </option>
        ))}
      </IssuePropertySelect>
      <IssueDueDateField workspaceId={workspaceId} issue={issue} />
    </div>
  )
}

/** The same details for people who cannot edit issues. */
export function ReadOnlyIssueProperties({ issue }: Pick<IssuePropertiesProps, 'issue'>) {
  const details: [string, ReactNode][] = [
    ['Status', <IssueStatusBadge status={issue.status} />],
    ['Priority', <IssuePriorityBadge priority={issue.priority} />],
    ['Type', <IssueTypeLabel type={issue.type} />],
    ['Assignee', issue.assignee?.fullName ?? 'Unassigned'],
    ['Due date', <IssueDueDate issue={issue} />],
  ]

  return (
    <dl className="grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
      {details.map(([label, value]) => (
        <div key={label} className="space-y-1.5">
          <dt className="text-xs font-medium text-slate-700">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
