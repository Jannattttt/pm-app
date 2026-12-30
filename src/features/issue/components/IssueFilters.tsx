import type { ReactNode } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { useProjects } from '../../project/hooks/useProjects.ts'
import { useMembers } from '../../teams/hooks/useTeam.ts'
import { UNASSIGNED, type IssueFilterValues } from '../issueFilters.ts'
import {
  ISSUE_PRIORITIES,
  ISSUE_PRIORITY_LABELS,
  ISSUE_STATUS_LABELS,
  ISSUE_STATUSES,
} from '../issueOptions.ts'
import { LabelOptions } from './LabelOptions.tsx'

interface IssueFiltersProps {
  workspaceId: string
  filters: IssueFilterValues
  /** Left out when every issue in the list has the same assignee or project. */
  showAssignee: boolean
  showProject: boolean
  onChange: (filters: IssueFilterValues) => void
  /** Omit when nothing is filtered. */
  onClear?: () => void
}

export function IssueFilters({
  workspaceId,
  filters,
  showAssignee,
  showProject,
  onChange,
  onClear,
}: IssueFiltersProps) {
  const { data: members = [] } = useMembers(workspaceId)
  const { data: projects = [] } = useProjects(workspaceId)

  const renderFilter = (name: keyof IssueFilterValues, children: ReactNode, label: string = name) => (
    <div className="w-[calc(50%-0.25rem)] sm:w-44">
      <Select
        aria-label={`Filter by ${label}`}
        value={filters[name]}
        // The options below only offer valid values.
        onChange={(event) =>
          onChange({ ...filters, [name]: event.target.value } as IssueFilterValues)
        }
      >
        {children}
      </Select>
    </div>
  )

  return (
    <div role="group" aria-label="Filters" className="flex flex-wrap items-center gap-2">
      {renderFilter(
        'status',
        <>
          <option value="all">All statuses</option>
          <option value="open">Open issues</option>
          <LabelOptions values={ISSUE_STATUSES} labels={ISSUE_STATUS_LABELS} />
        </>,
      )}
      {renderFilter(
        'priority',
        <>
          <option value="all">All priorities</option>
          <LabelOptions values={ISSUE_PRIORITIES} labels={ISSUE_PRIORITY_LABELS} />
        </>,
      )}
      {showAssignee &&
        renderFilter(
          'assignee',
          <>
            <option value="all">All assignees</option>
            <option value={UNASSIGNED}>Unassigned</option>
            {members.map(({ userId, fullName }) => (
              <option key={userId} value={userId}>
                {fullName}
              </option>
            ))}
          </>,
        )}
      {showProject &&
        renderFilter(
          'project',
          <>
            <option value="all">All projects</option>
            {projects.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </>,
        )}
      {renderFilter(
        'dueDate',
        <>
          <option value="all">Any due date</option>
          <option value="overdue">Overdue</option>
          <option value="soon">Due in 7 days</option>
          <option value="none">No due date</option>
        </>,
        'due date',
      )}
      {onClear && (
        <Button variant="outline" onClick={onClear}>
          Reset filters
        </Button>
      )}
    </div>
  )
}
