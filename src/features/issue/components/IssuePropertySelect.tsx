import type { ReactNode } from 'react'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { useUpdateIssue } from '../hooks/useIssues.ts'
import type { IssueDetails } from '../types.ts'

interface IssuePropertySelectProps {
  workspaceId: string
  issueId: string
  label: string
  value: string
  /** Turns the chosen option into the change to save. */
  toChanges: (value: string) => Partial<IssueDetails>
  children: ReactNode
}

/** Saves as soon as another option is chosen, and goes back to the saved one after a failure. */
export function IssuePropertySelect({
  workspaceId,
  issueId,
  label,
  value,
  toChanges,
  children,
}: IssuePropertySelectProps) {
  const updateIssue = useUpdateIssue(workspaceId)
  const [pendingChange] = Object.values(updateIssue.variables?.changes ?? {})

  return (
    <FormField
      label={label}
      error={updateIssue.isError ? 'This change was not saved. Please try again.' : undefined}
    >
      {(controlProps) => (
        <Select
          {...controlProps}
          value={updateIssue.isPending ? (pendingChange ?? '') : value}
          onChange={(event) =>
            updateIssue.mutate({ issueId, changes: toChanges(event.target.value) })
          }
        >
          {children}
        </Select>
      )}
    </FormField>
  )
}
