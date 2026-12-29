import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Input } from '../../../components/ui/Input.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { PERMISSION_DETAILS } from '../../access/permissionDetails.ts'
import { PERMISSIONS } from '../../access/types.ts'
import { useSaveRole } from '../hooks/useRoles.ts'
import { roleSchema, type RoleFormValues } from '../schemas/roleSchema.ts'
import { RoleError } from '../services/roleError.ts'
import type { WorkspaceRole } from '../types.ts'

interface RoleDialogProps {
  workspaceId: string
  /** The role to edit. Omit to create one. */
  role?: WorkspaceRole
  onClose: () => void
}

export function RoleDialog({ workspaceId, role, onClose }: RoleDialogProps) {
  const { can } = useAccess()
  const saveRole = useSaveRole(workspaceId, role?.id)
  // People can only grant or remove permissions they hold, so nobody can raise their own access.
  const lockedPermissions = role?.permissions.filter((permission) => !can(permission)) ?? []
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: role?.name ?? '',
      permissions: role?.permissions.filter(can) ?? [],
    },
  })

  const title = role ? 'Edit role' : 'New role'
  const nameError = saveRole.error instanceof RoleError ? saveRole.error.message : undefined

  const handleSave = ({ name, permissions }: RoleFormValues) =>
    saveRole.mutate(
      { name, permissions: [...permissions, ...lockedPermissions] },
      { onSuccess: onClose },
    )

  return (
    <Dialog
      label={title}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form noValidate className="space-y-4 p-6" onSubmit={handleSubmit(handleSave)}>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-600">
            {role && role.memberCount > 0
              ? 'Changes apply to everyone with this role.'
              : 'Choose what people with this role can do.'}
          </p>
        </div>
        {saveRole.error && !nameError && (
          <p
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            We could not save the role. Please try again.
          </p>
        )}
        <FormField label="Role Name" error={errors.name?.message ?? nameError}>
          {(controlProps) => (
            <Input
              {...controlProps}
              {...register('name', { onChange: () => saveRole.error && saveRole.reset() })}
              type="text"
              autoComplete="off"
              placeholder="Team Lead"
              disabled={saveRole.isPending}
            />
          )}
        </FormField>
        <fieldset disabled={saveRole.isPending}>
          <legend className="mb-1.5 text-xs font-medium text-slate-700">Permissions</legend>
          <ul className="divide-y divide-slate-200/80 rounded-md border border-slate-200">
            {PERMISSIONS.map((permission) => {
              const { label, description } = PERMISSION_DETAILS[permission]
              const canGrant = can(permission)
              const controlProps = canGrant
                ? { ...register('permissions'), value: permission }
                : { checked: lockedPermissions.includes(permission), readOnly: true }
              return (
                <li key={permission}>
                  <label className="flex gap-3 px-3 py-2 has-disabled:opacity-50">
                    <input
                      {...controlProps}
                      type="checkbox"
                      disabled={!canGrant}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
                    />
                    <span>
                      <span className="block text-sm text-slate-900">{label}</span>
                      <span className="block text-xs text-slate-500">{description}</span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={saveRole.isPending} loadingLabel="Saving...">
            {role ? 'Save changes' : 'Create role'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
