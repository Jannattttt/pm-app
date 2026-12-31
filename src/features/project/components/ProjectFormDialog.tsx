import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { PROJECT_COLOR_CLASSES, PROJECT_COLORS } from '../../../lib/projectColors.ts'
import { PROJECT_STATUS_DISPLAY, PROJECT_STATUSES, type ProjectStatus } from '../projectStatuses.ts'
import { projectSchema, type ProjectFormValues } from '../schemas/projectSchemas.ts'
import { ProjectError, type ProjectErrorCode } from '../services/projectError.ts'
import type { Project } from '../types.ts'

interface ProjectFormDialogProps {
  title: string
  submitLabel: string
  /** The project to edit. Omit to create one. */
  project?: Project
  /** The status of a new project at first. */
  defaultStatus?: ProjectStatus
  isPending: boolean
  error: Error | null
  onClearError: () => void
  onSubmit: (values: ProjectFormValues) => void
  onClose: () => void
}

export function ProjectFormDialog({
  title,
  submitLabel,
  project,
  defaultStatus = 'planning',
  isPending,
  error,
  onClearError,
  onSubmit,
  onClose,
}: ProjectFormDialogProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name ?? '',
      key: project?.key ?? '',
      description: project?.description ?? '',
      color: project?.color ?? 'indigo',
      status: project?.status ?? defaultStatus,
    },
  })

  const serverError = (code: ProjectErrorCode) =>
    error instanceof ProjectError && error.code === code ? error.message : undefined
  const fieldOptions = { onChange: () => error && onClearError() }

  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form noValidate className="space-y-4 p-6" onSubmit={handleSubmit(onSubmit)}>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        {error && !(error instanceof ProjectError) && (
          <p
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            We could not save the project. Please try again.
          </p>
        )}
        <fieldset disabled={isPending} className="space-y-4">
          <FormField label="Project Name" error={errors.name?.message ?? serverError('name_taken')}>
            {(controlProps) => (
              <Input
                {...controlProps}
                {...register('name', fieldOptions)}
                type="text"
                autoComplete="off"
                placeholder="Web Client"
              />
            )}
          </FormField>
          <FormField
            label="Key"
            error={errors.key?.message ?? serverError('key_taken')}
            hint={
              project
                ? 'The key cannot be changed'
                : 'Starts every issue ID, such as WEB-12. It cannot be changed later.'
            }
          >
            {(controlProps) => (
              <Input
                {...controlProps}
                {...register('key', fieldOptions)}
                type="text"
                autoComplete="off"
                placeholder="WEB"
                readOnly={Boolean(project)}
                className="font-mono uppercase read-only:bg-slate-50"
              />
            )}
          </FormField>
          <FormField label="Description (optional)" error={errors.description?.message}>
            {(controlProps) => (
              <Input
                {...controlProps}
                {...register('description', fieldOptions)}
                type="text"
                autoComplete="off"
                placeholder="What is this project for?"
              />
            )}
          </FormField>
          <FormField label="Status" error={errors.status?.message}>
            {(controlProps) => (
              <Select {...controlProps} {...register('status')}>
                {PROJECT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {PROJECT_STATUS_DISPLAY[status].label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <fieldset>
            <legend className="mb-1.5 text-xs font-medium text-slate-700">Colour</legend>
            <div className="flex flex-wrap gap-3">
              {PROJECT_COLORS.map((color) => (
                <label key={color} title={color} className="relative h-7 w-7 capitalize">
                  <input
                    {...register('color')}
                    type="radio"
                    value={color}
                    className="peer absolute inset-0 cursor-pointer opacity-0"
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none block h-7 w-7 rounded-md ring-offset-2 peer-checked:ring-2 peer-checked:ring-slate-900 peer-focus-visible:ring-2 peer-focus-visible:ring-brand ${PROJECT_COLOR_CLASSES[color]}`}
                  />
                  <span className="sr-only">{color}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isPending} loadingLabel="Saving...">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
