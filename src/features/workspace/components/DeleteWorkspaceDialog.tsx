import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useDeleteWorkspace } from '../hooks/useWorkspaces.ts'
import { WorkspaceError } from '../services/workspaceError.ts'
import type { Workspace } from '../types.ts'

interface DeleteWorkspaceDialogProps {
  workspace: Workspace
  onClose: () => void
}

/** Asks for the workspace's name, because this deletes everyone's work in it. */
export function DeleteWorkspaceDialog({ workspace, onClose }: DeleteWorkspaceDialogProps) {
  const navigate = useNavigate()
  const userId = useSessionStore((state) => state.session?.user.id)
  const [typedName, setTypedName] = useState('')
  const { mutate, isPending, error } = useDeleteWorkspace(() =>
    navigate('/dashboard', { replace: true, flushSync: true }),
  )
  const canDelete = typedName.trim() === workspace.name

  let errorMessage: string | undefined
  if (error instanceof WorkspaceError) errorMessage = error.message
  else if (error) errorMessage = 'We could not delete the workspace. Please try again.'

  return (
    <Dialog
      label="Delete workspace?"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form
        className="space-y-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          if (canDelete && userId) mutate({ workspaceId: workspace.id, userId })
        }}
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">Delete workspace?</h2>
          <p className="text-sm break-words text-slate-600">
            <span className="font-medium">{workspace.name}</span> and all its projects, issues,
            roles and invitations will be deleted for everyone. This cannot be undone.
          </p>
        </div>
        <FormField label={`Type "${workspace.name}" to confirm`} error={errorMessage}>
          {(controlProps) => (
            <Input
              {...controlProps}
              type="text"
              autoComplete="off"
              value={typedName}
              disabled={isPending}
              onChange={(event) => setTypedName(event.target.value)}
            />
          )}
        </FormField>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={!canDelete}
            isLoading={isPending}
            loadingLabel="Deleting..."
          >
            Delete workspace
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
