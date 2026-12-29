import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { useRevokeInvitation } from '../hooks/useTeam.ts'
import type { Invitation } from '../types.ts'

interface RevokeInvitationDialogProps {
  workspaceId: string
  invitation: Invitation
  onClose: () => void
}

export function RevokeInvitationDialog({
  workspaceId,
  invitation,
  onClose,
}: RevokeInvitationDialogProps) {
  const revoke = useRevokeInvitation(workspaceId)

  return (
    <Dialog
      label="Revoke invitation"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <div className="space-y-4 p-6">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">Revoke invitation?</h2>
          <p className="text-sm text-slate-600">
            The link sent to <span className="font-medium break-words">{invitation.email}</span>{' '}
            will stop working. You can invite them again later.
          </p>
        </div>
        {revoke.isError && (
          <p role="alert" className="text-xs text-rose-600">
            We could not revoke the invitation. Please try again.
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            isLoading={revoke.isPending}
            loadingLabel="Revoking..."
            onClick={() => revoke.mutate(invitation.id, { onSuccess: onClose })}
          >
            Revoke
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
