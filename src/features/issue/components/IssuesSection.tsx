import { useState } from 'react'
import { useIssues } from '../hooks/useIssues.ts'
import { filterIssues, NO_FILTERS, type IssueFilterValues } from '../issueFilters.ts'
import { IssueFilters } from './IssueFilters.tsx'
import { IssueGroups } from './IssueGroups.tsx'

interface IssuesSectionProps {
  workspaceId: string
  /** Only lists issues assigned to this person. */
  assigneeId?: string
  /** The filters shown at first and after a reset. */
  defaultFilters?: IssueFilterValues
  emptyMessage: string
}

/** Issues grouped by status, with filters. */
export function IssuesSection({
  workspaceId,
  assigneeId,
  defaultFilters = NO_FILTERS,
  emptyMessage,
}: IssuesSectionProps) {
  const { data } = useIssues(workspaceId)
  const [filters, setFilters] = useState(defaultFilters)
  const issues = data?.filter(({ assignee }) => !assigneeId || assignee?.userId === assigneeId)
  const hasIssues = Boolean(issues?.length)

  return (
    <IssueGroups
      workspaceId={workspaceId}
      issues={issues && filterIssues(issues, filters)}
      emptyMessage={hasIssues ? 'No issues match these filters.' : emptyMessage}
      // A new issue starts unassigned, so it would not show up in one person's list.
      canAddIssues={!assigneeId}
      filters={
        hasIssues && (
          <IssueFilters
            workspaceId={workspaceId}
            filters={filters}
            showAssignee={!assigneeId}
            showProject
            onChange={setFilters}
            onClear={filters === defaultFilters ? undefined : () => setFilters(defaultFilters)}
          />
        )
      }
    />
  )
}
