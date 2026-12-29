import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { useInviteMember } from '../hooks/useTeam.ts'
import { inviteMemberSchema, type InviteMemberFormValues } from '../schemas/inviteMemberSchema.ts'
import { TeamError } from '../services/teamError.ts'
import { CopyInvitationLink } from './CopyInvitationLink.tsx'
import { RoleSelect } from './RoleSelect.tsx'

interface InviteMemberDialogProps {
  workspace: { id: string; name: string }
  onClose: () => void
}

export function InviteMemberDialog({ workspace, onClose }: InviteMemberDialogProps) {
  const invite = useInviteMember(workspace.id)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteMemberFormValues>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { email: '', roleId: '' },
  })

  const emailError = invite.error instanceof TeamError ? invite.error.message : undefined
  const formError =
    invite.error && !emailError && 'We could not create the invitation. Please try again.'

  return (
    <Dialog
      label="Invite member"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      {invite.isSuccess ? (
        <div className="space-y-4 p-6">
          <div role="status" className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900">Invitation created</h2>
            <p className="text-sm text-slate-600">
              Send this link to{' '}
              <span className="font-medium break-words">{invite.data.email}</span> so they can join
              as {invite.data.role.name}. It works once and expires in 7 days.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <CopyInvitationLink invitation={invite.data} />
            <Button size="toolbar" onClick={onClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form
          noValidate
          className="space-y-4 p-6"
          onSubmit={handleSubmit((values) => invite.mutate(values))}
        >
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900">Invite member</h2>
            <p className="text-sm text-slate-600">
              They will join {workspace.name} with the role you choose.
            </p>
          </div>
          {formError && (
            <p
              role="alert"
              className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
            >
              {formError}
            </p>
          )}
          <fieldset disabled={invite.isPending} className="space-y-4">
            <FormField label="Work Email" error={errors.email?.message ?? emailError}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  {...register('email', { onChange: () => invite.error && invite.reset() })}
                  type="email"
                  autoComplete="off"
                  placeholder="name@company.com"
                />
              )}
            </FormField>
            <FormField label="Role" error={errors.roleId?.message}>
              {(controlProps) => (
                <RoleSelect
                  {...controlProps}
                  {...register('roleId')}
                  workspaceId={workspace.id}
                />
              )}
            </FormField>
          </fieldset>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={invite.isPending} loadingLabel="Inviting...">
              Create invitation
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  )
}
