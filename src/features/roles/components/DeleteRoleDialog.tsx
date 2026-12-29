import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { useDeleteRole } from '../hooks/useRoles.ts'
import { RoleError } from '../services/roleError.ts'
import type { WorkspaceRole } from '../types.ts'

interface DeleteRoleDialogProps {
  workspaceId: string
  role: WorkspaceRole
  onClose: () => void
}

export function DeleteRoleDialog({ workspaceId, role, onClose }: DeleteRoleDialogProps) {
  const deleteRole = useDeleteRole(workspaceId)

  return (
    <Dialog
      label="Delete role"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <div className="space-y-4 p-6">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">Delete role?</h2>
          <p className="text-sm text-slate-600">
            <span className="font-medium break-words">{role.name}</span> will be removed from this
            workspace. This cannot be undone.
          </p>
        </div>
        {deleteRole.error && (
          <p role="alert" className="text-xs text-rose-600">
            {deleteRole.error instanceof RoleError
              ? deleteRole.error.message
              : 'We could not delete the role. Please try again.'}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            isLoading={deleteRole.isPending}
            loadingLabel="Deleting..."
            onClick={() => deleteRole.mutate(role.id, { onSuccess: onClose })}
          >
            Delete role
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
