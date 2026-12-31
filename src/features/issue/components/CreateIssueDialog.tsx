import { zodResolver } from '@hookform/resolvers/zod'
import type { BaseSyntheticEvent } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { Textarea } from '../../../components/ui/Textarea.tsx'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useProjectMembers, useProjects } from '../../project/hooks/useProjects.ts'
import { DUE_DATE_ERROR, MAX_DUE_DATE, MIN_DUE_DATE } from '../dueDate.ts'
import { useIssueLink } from '../hooks/useIssueLink.ts'
import { useCreateIssue } from '../hooks/useIssues.ts'
import {
  ISSUE_PRIORITIES,
  ISSUE_PRIORITY_LABELS,
  ISSUE_STATUS_LABELS,
  ISSUE_STATUSES,
  ISSUE_TYPE_LABELS,
  ISSUE_TYPES,
  type IssueStatus,
} from '../issueOptions.ts'
import { createIssueSchema, type CreateIssueFormValues } from '../schemas/issueSchemas.ts'
import { LabelOptions } from './LabelOptions.tsx'

interface CreateIssueDialogProps {
  workspaceId: string
  /** Chosen at first, such as the project being viewed. */
  defaultProjectId?: string
  defaultStatus?: IssueStatus
  onClose: () => void
}

/** Creates an issue and opens it. */
export function CreateIssueDialog({
  workspaceId,
  defaultProjectId = '',
  defaultStatus = 'backlog',
  onClose,
}: CreateIssueDialogProps) {
  const reporterId = useSessionStore((state) => state.session?.user.id)
  const { openIssue } = useIssueLink()
  const createIssue = useCreateIssue(workspaceId)
  const { data: projects, isError: projectsFailed } = useProjects(workspaceId)
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<CreateIssueFormValues>({
    resolver: zodResolver(createIssueSchema),
    defaultValues: {
      projectId: defaultProjectId,
      title: '',
      description: '',
      type: 'task',
      status: defaultStatus,
      priority: 'medium',
      assigneeId: '',
      dueDate: '',
    },
  })
  const projectId = useWatch({ control, name: 'projectId' })
  const { data: members, isError: membersFailed } = useProjectMembers(workspaceId, projectId)

  let projectPlaceholder = 'Loading projects...'
  if (projectsFailed) projectPlaceholder = 'Projects could not be loaded'
  if (projects) projectPlaceholder = projects.length > 0 ? 'Choose a project' : 'No projects yet'

  let assigneeHint: string | undefined
  if (!projectId) assigneeHint = 'Choose a project first'
  else if (membersFailed) assigneeHint = 'Project members could not be loaded'

  const handleCreate = (
    { assigneeId, dueDate, ...values }: CreateIssueFormValues,
    event?: BaseSyntheticEvent,
  ) => {
    if (!reporterId) return
    // Browsers report a half-typed date as empty, so it would be lost without notice.
    const dueDateInput = (event?.target as HTMLFormElement | undefined)?.elements.namedItem('dueDate')
    if (dueDateInput instanceof HTMLInputElement && dueDateInput.validity.badInput) {
      setError('dueDate', { message: DUE_DATE_ERROR }, { shouldFocus: true })
      return
    }
    createIssue.mutate(
      { ...values, assigneeId: assigneeId || null, dueDate: dueDate || null, reporterId },
      {
        onSuccess: ({ key }) => {
          onClose()
          void openIssue(key)
        },
      },
    )
  }

  return (
    <Dialog
      label="New issue"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form noValidate className="space-y-4 p-6" onSubmit={handleSubmit(handleCreate)}>
        <h2 className="text-sm font-semibold text-slate-900">New issue</h2>
        {createIssue.isError && (
          <p
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            We could not create the issue. Please try again.
          </p>
        )}
        <fieldset disabled={createIssue.isPending} className="space-y-4">
          <FormField
            label="Project"
            error={errors.projectId?.message}
            hint={
              projects?.length === 0
                ? 'Every issue belongs to a project, so create a project first'
                : undefined
            }
          >
            {(controlProps) => (
              <Select
                {...controlProps}
                // People can only be assigned issues in their own projects.
                {...register('projectId', { onChange: () => setValue('assigneeId', '') })}
              >
                <option value="">{projectPlaceholder}</option>
                {projects?.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <FormField label="Title" error={errors.title?.message}>
            {(controlProps) => (
              <Input
                {...controlProps}
                {...register('title')}
                type="text"
                autoComplete="off"
                placeholder="What needs to be done?"
              />
            )}
          </FormField>
          <FormField label="Description (optional)" error={errors.description?.message}>
            {(controlProps) => (
              <Textarea
                {...controlProps}
                {...register('description')}
                rows={4}
                placeholder="Add any details that help"
              />
            )}
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Type" error={errors.type?.message}>
              {(controlProps) => (
                <Select {...controlProps} {...register('type')}>
                  <LabelOptions values={ISSUE_TYPES} labels={ISSUE_TYPE_LABELS} />
                </Select>
              )}
            </FormField>
            <FormField label="Status" error={errors.status?.message}>
              {(controlProps) => (
                <Select {...controlProps} {...register('status')}>
                  <LabelOptions values={ISSUE_STATUSES} labels={ISSUE_STATUS_LABELS} />
                </Select>
              )}
            </FormField>
            <FormField label="Priority" error={errors.priority?.message}>
              {(controlProps) => (
                <Select {...controlProps} {...register('priority')}>
                  <LabelOptions values={ISSUE_PRIORITIES} labels={ISSUE_PRIORITY_LABELS} />
                </Select>
              )}
            </FormField>
            <FormField label="Assignee" error={errors.assigneeId?.message} hint={assigneeHint}>
              {(controlProps) => (
                <Select {...controlProps} {...register('assigneeId')}>
                  <option value="">Unassigned</option>
                  {members?.map(({ userId, fullName }) => (
                    <option key={userId} value={userId}>
                      {fullName}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <FormField label="Due date (optional)" error={errors.dueDate?.message}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  {...register('dueDate')}
                  type="date"
                  min={MIN_DUE_DATE}
                  max={MAX_DUE_DATE}
                />
              )}
            </FormField>
          </div>
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={createIssue.isPending} loadingLabel="Creating...">
            Create issue
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
