import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { useChangeMemberRole } from '../hooks/useTeam.ts'
import { TeamError } from '../services/teamError.ts'
import type { WorkspaceMember } from '../types.ts'
import { RoleSelect } from './RoleSelect.tsx'

interface ChangeRoleDialogProps {
  workspaceId: string
  member: WorkspaceMember
  isCurrentUser: boolean
  onClose: () => void
}

export function ChangeRoleDialog({
  workspaceId,
  member,
  isCurrentUser,
  onClose,
}: ChangeRoleDialogProps) {
  const [roleId, setRoleId] = useState(member.role.id)
  const changeRole = useChangeMemberRole(workspaceId)
  const errorMessage =
    changeRole.error instanceof TeamError
      ? changeRole.error.message
      : changeRole.error && 'We could not change the role. Please try again.'

  return (
    <Dialog
      label="Change role"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form
        className="space-y-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          changeRole.mutate({ userId: member.userId, roleId }, { onSuccess: onClose })
        }}
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">Change role</h2>
          <p className="text-sm text-slate-600">
            {isCurrentUser
              ? 'This is your own role. You may lose access to some features, including this one.'
              : `Choose what ${member.fullName} can do in this workspace.`}
          </p>
        </div>
        <FormField label="Role" error={errorMessage ?? undefined}>
          {(controlProps) => (
            <RoleSelect
              {...controlProps}
              workspaceId={workspaceId}
              value={roleId}
              disabled={changeRole.isPending}
              onChange={(event) => {
                changeRole.reset()
                setRoleId(event.target.value)
              }}
            />
          )}
        </FormField>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!roleId || roleId === member.role.id}
            isLoading={changeRole.isPending}
            loadingLabel="Saving..."
          >
            Save role
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
