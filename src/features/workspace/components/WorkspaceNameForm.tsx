import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useRenameWorkspace } from '../hooks/useWorkspaces.ts'
import { workspaceSchema, type WorkspaceFormValues } from '../schemas/workspaceSchema.ts'
import { WorkspaceError } from '../services/workspaceError.ts'
import type { Workspace } from '../types.ts'

export function WorkspaceNameForm({ workspace }: { workspace: Workspace }) {
  const userId = useSessionStore((state) => state.session?.user.id)
  const rename = useRenameWorkspace()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: workspace.name },
  })

  let serverError: string | undefined
  if (rename.error instanceof WorkspaceError) serverError = rename.error.message
  else if (rename.error) serverError = 'We could not save the name. Please try again.'

  const handleSave = ({ name }: WorkspaceFormValues) => {
    if (!userId) return
    rename.mutate({ workspaceId: workspace.id, name, userId }, { onSuccess: () => reset({ name }) })
  }

  return (
    <form noValidate className="space-y-4" onSubmit={handleSubmit(handleSave)}>
      <fieldset disabled={rename.isPending}>
        <FormField label="Workspace Name" error={errors.name?.message ?? serverError}>
          {(controlProps) => (
            <Input
              {...controlProps}
              // Editing clears the result of the previous save.
              {...register('name', { onChange: () => !rename.isIdle && rename.reset() })}
              type="text"
              autoComplete="off"
            />
          )}
        </FormField>
      </fieldset>
      <div className="flex items-center gap-3">
        <Button type="submit" isLoading={rename.isPending} loadingLabel="Saving...">
          Save name
        </Button>
        <p role="status" className="text-xs font-medium text-emerald-700">
          {rename.isSuccess && 'Workspace renamed'}
        </p>
      </div>
    </form>
  )
}
