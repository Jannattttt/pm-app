import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { Textarea } from '../../../components/ui/Textarea.tsx'
import { useUpdateIssue } from '../hooks/useIssues.ts'
import { issueTextSchema, type IssueTextFormValues } from '../schemas/issueSchemas.ts'
import type { Issue } from '../types.ts'

interface IssueTextFormProps {
  workspaceId: string
  issue: Issue
  onDone: () => void
}

/** Edits the title and description. */
export function IssueTextForm({ workspaceId, issue, onDone }: IssueTextFormProps) {
  const updateIssue = useUpdateIssue(workspaceId)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IssueTextFormValues>({
    resolver: zodResolver(issueTextSchema),
    defaultValues: { title: issue.title, description: issue.description },
  })

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((changes) =>
        updateIssue.mutate({ issueId: issue.id, changes }, { onSuccess: onDone }),
      )}
    >
      {updateIssue.isError && (
        <p
          role="alert"
          className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
        >
          We could not save the issue. Please try again.
        </p>
      )}
      <fieldset disabled={updateIssue.isPending} className="space-y-4">
        <FormField label="Title" error={errors.title?.message}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('title')}
              type="text"
              autoComplete="off"
              autoFocus
            />
          )}
        </FormField>
        <FormField label="Description (optional)" error={errors.description?.message}>
          {(controlProps) => (
            <Textarea {...controlProps} {...register('description')} rows={8} />
          )}
        </FormField>
      </fieldset>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" isLoading={updateIssue.isPending} loadingLabel="Saving...">
          Save changes
        </Button>
      </div>
    </form>
  )
}
