import type { ComponentProps } from 'react'
import { Select } from '../../../components/ui/Select.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useRoles } from '../../roles/hooks/useRoles.ts'

interface RoleSelectProps extends Omit<ComponentProps<'select'>, 'children'> {
  workspaceId: string
}

/** Lists the roles the signed-in user may give to others. */
export function RoleSelect({ workspaceId, disabled, ...props }: RoleSelectProps) {
  const { canAssign } = useAccess()
  const { data: roles, isError } = useRoles(workspaceId)
  const placeholder = isError ? 'Roles could not be loaded' : 'Loading roles...'

  return (
    <Select {...props} disabled={disabled || !roles}>
      <option value="">{roles ? 'Choose a role' : placeholder}</option>
      {roles?.filter(canAssign).map((role) => (
        <option key={role.id} value={role.id}>
          {role.name}
        </option>
      ))}
    </Select>
  )
}
