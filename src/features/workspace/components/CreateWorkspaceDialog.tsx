import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useCreateWorkspace } from '../hooks/useCreateWorkspace.ts'
import { workspaceSchema, type WorkspaceFormValues } from '../schemas/workspaceSchema.ts'
import { WorkspaceError } from '../services/workspaceError.ts'

interface CreateWorkspaceDialogProps {
  onClose: () => void
}

/** Creates a workspace and switches to it. */
export function CreateWorkspaceDialog({ onClose }: CreateWorkspaceDialogProps) {
  const navigate = useNavigate()
  const creatorId = useSessionStore((state) => state.session?.user.id)
  const setActiveWorkspaceId = useActiveWorkspaceStore((state) => state.setActiveWorkspaceId)
  const { mutate, isPending, error, reset } = useCreateWorkspace()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: { name: '' },
  })
  const isNameError = error instanceof WorkspaceError

  const handleCreate = ({ name }: WorkspaceFormValues) => {
    if (!creatorId) return
    mutate(
      { name, creatorId },
      {
        onSuccess: ({ id }) => {
          onClose()
          setActiveWorkspaceId(id)
          // The current page may show something from the previous workspace.
          void navigate('/dashboard')
        },
      },
    )
  }

  return (
    <Dialog
      label="New workspace"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form noValidate className="space-y-4 p-6" onSubmit={handleSubmit(handleCreate)}>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">New workspace</h2>
          <p className="text-sm text-slate-600">
            It has its own projects, issues, people and roles. You will be its administrator and can
            invite others from Teams.
          </p>
        </div>
        {error && !isNameError && (
          <p
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            We could not create the workspace. Please try again.
          </p>
        )}
        <fieldset disabled={isPending}>
          <FormField
            label="Workspace Name"
            error={errors.name?.message ?? (isNameError ? error.message : undefined)}
          >
            {(controlProps) => (
              <Input
                {...controlProps}
                {...register('name', { onChange: () => error && reset() })}
                type="text"
                autoComplete="off"
                placeholder="Design Team"
              />
            )}
          </FormField>
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isPending} loadingLabel="Creating...">
            Create workspace
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
