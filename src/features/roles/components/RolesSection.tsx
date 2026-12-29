import { Plus } from 'lucide-react'
import { useState } from 'react'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { PERMISSION_DETAILS } from '../../access/permissionDetails.ts'
import { PERMISSIONS } from '../../access/types.ts'
import { useRoles } from '../hooks/useRoles.ts'
import type { WorkspaceRole } from '../types.ts'
import { DeleteRoleDialog } from './DeleteRoleDialog.tsx'
import { RoleDialog } from './RoleDialog.tsx'

type OpenDialog = { type: 'create' } | { type: 'edit' | 'delete'; role: WorkspaceRole }

function describePermissions({ permissions }: WorkspaceRole): string {
  if (permissions.length === PERMISSIONS.length) return 'All permissions'
  if (permissions.length === 0) return 'View only'
  return PERMISSIONS.filter((permission) => permissions.includes(permission))
    .map((permission) => PERMISSION_DETAILS[permission].label)
    .join(', ')
}

export function RolesSection({ workspaceId }: { workspaceId: string }) {
  const [openDialog, setOpenDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setOpenDialog(null)

  return (
    <>
      <QuerySection
        title="Roles"
        query={useRoles(workspaceId)}
        emptyMessage="No roles yet."
        action={
          <Button size="toolbar" onClick={() => setOpenDialog({ type: 'create' })}>
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            New role
          </Button>
        }
      >
        {(roles) => (
          <DataTable
            label="Roles"
            columns={['Role', 'Permissions', 'Members', <span className="sr-only">Actions</span>]}
          >
            {roles.map((role) => (
              <tr key={role.id} className="h-12 hover:bg-slate-50">
                <td className="px-4 py-2 font-medium text-slate-900">{role.name}</td>
                <td className="min-w-48 px-4 py-2">{describePermissions(role)}</td>
                <td className="px-4 py-2">{role.memberCount}</td>
                <td className="px-4 py-2">
                  {role.isProtected ? (
                    <p className="text-right text-xs whitespace-nowrap text-slate-500">
                      Built-in role
                    </p>
                  ) : (
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Edit ${role.name}`}
                        onClick={() => setOpenDialog({ type: 'edit', role })}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Delete ${role.name}`}
                        onClick={() => setOpenDialog({ type: 'delete', role })}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>

      {openDialog?.type === 'create' && (
        <RoleDialog workspaceId={workspaceId} onClose={closeDialog} />
      )}
      {openDialog?.type === 'edit' && (
        <RoleDialog workspaceId={workspaceId} role={openDialog.role} onClose={closeDialog} />
      )}
      {openDialog?.type === 'delete' && (
        <DeleteRoleDialog workspaceId={workspaceId} role={openDialog.role} onClose={closeDialog} />
      )}
    </>
  )
}
