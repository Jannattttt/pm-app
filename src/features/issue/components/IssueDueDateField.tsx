import { useState } from 'react'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { DUE_DATE_ERROR, isOverdue, MAX_DUE_DATE, MIN_DUE_DATE } from '../dueDate.ts'
import { useUpdateIssue } from '../hooks/useIssues.ts'
import type { Issue } from '../types.ts'

interface IssueDueDateFieldProps {
  workspaceId: string
  issue: Issue
}

/** Saves as soon as the date is complete, and goes back to the saved one after a failure. */
export function IssueDueDateField({ workspaceId, issue }: IssueDueDateFieldProps) {
  const updateIssue = useUpdateIssue(workspaceId)
  // What is being typed, so that saving never replaces it halfway. Null once it is saved.
  const [draft, setDraft] = useState<string | null>(null)
  const [isInvalid, setIsInvalid] = useState(false)
  const value = draft ?? issue.dueDate ?? ''

  const save = (dueDate: string) => {
    setDraft(dueDate)
    setIsInvalid(false)
    updateIssue.mutate(
      { issueId: issue.id, changes: { dueDate: dueDate || null } },
      {
        onSuccess: () => setDraft((current) => (current === dueDate ? null : current)),
        onError: () => setDraft(null),
      },
    )
  }

  let error: string | undefined
  if (isInvalid) error = DUE_DATE_ERROR
  else if (updateIssue.isError) error = 'This change was not saved. Please try again.'

  return (
    <FormField
      label="Due date"
      error={error}
      hint={isOverdue(issue) ? 'This issue is overdue' : undefined}
      labelAction={
        value && (
          <button
            type="button"
            aria-label="Clear due date"
            onClick={() => save('')}
            className="rounded-sm text-xs font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
          >
            Clear
          </button>
        )
      }
    >
      {(controlProps) => (
        <Input
          {...controlProps}
          type="date"
          min={MIN_DUE_DATE}
          max={MAX_DUE_DATE}
          value={value}
          onChange={({ target }) => {
            if (target.validity.valid) save(target.value)
            else setDraft(target.value)
          }}
          // Not while typing, when the date is naturally incomplete.
          onBlur={({ target }) => setIsInvalid(!target.validity.valid)}
        />
      )}
    </FormField>
  )
}
