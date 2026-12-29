import { useState } from 'react'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { useIssues } from '../hooks/useIssues.ts'
import { filterIssues, NO_FILTERS, type IssueFilterValues } from '../issueFilters.ts'
import { IssueFilters } from './IssueFilters.tsx'
import { IssueTable } from './IssueTable.tsx'

interface IssuesSectionProps {
  workspaceId: string
  /** Only lists issues in this project. */
  projectId?: string
  /** Only lists issues assigned to this person. */
  assigneeId?: string
  /** The filters shown at first and after a reset. */
  defaultFilters?: IssueFilterValues
  emptyMessage: string
}

/** Table of issues with filters. */
export function IssuesSection({
  workspaceId,
  projectId,
  assigneeId,
  defaultFilters = NO_FILTERS,
  emptyMessage,
}: IssuesSectionProps) {
  const { data, isError, refetch } = useIssues(workspaceId)
  const [filters, setFilters] = useState(defaultFilters)
  const issues = data?.filter(
    ({ project, assignee }) =>
      (!projectId || project.id === projectId) && (!assigneeId || assignee?.userId === assigneeId),
  )
  const hasIssues = Boolean(issues?.length)

  return (
    <QuerySection
      title="Issues"
      query={{ data: issues && filterIssues(issues, filters), isError, refetch }}
      emptyMessage={hasIssues ? 'No issues match these filters.' : emptyMessage}
      filters={
        hasIssues && (
          <IssueFilters
            workspaceId={workspaceId}
            filters={filters}
            showAssignee={!assigneeId}
            showProject={!projectId}
            onChange={setFilters}
            onClear={filters === defaultFilters ? undefined : () => setFilters(defaultFilters)}
          />
        )
      }
    >
      {(visibleIssues) => <IssueTable issues={visibleIssues} showProject={!projectId} />}
    </QuerySection>
  )
}
