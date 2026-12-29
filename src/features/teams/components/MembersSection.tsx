import { useState } from 'react'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { getInitials } from '../../../lib/getInitials.ts'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useMembers } from '../hooks/useTeam.ts'
import type { WorkspaceMember } from '../types.ts'
import { ChangeRoleDialog } from './ChangeRoleDialog.tsx'

export function MembersSection({ workspaceId }: { workspaceId: string }) {
  const { can, canAssign } = useAccess()
  const currentUserId = useSessionStore((state) => state.session?.user.id)
  const [memberToChange, setMemberToChange] = useState<WorkspaceMember | null>(null)
  const canManage = can('members:manage')

  return (
    <>
      <QuerySection title="Members" query={useMembers(workspaceId)} emptyMessage="No members yet.">
        {(members) => (
          <DataTable
            label="Members"
            columns={[
              'Name',
              'Role',
              ...(canManage ? [<span className="sr-only">Actions</span>] : []),
            ]}
          >
            {members.map((member) => (
              <tr key={member.userId} className="hover:bg-slate-50">
                <td className="px-4 py-2">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700"
                    >
                      {getInitials(member.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900">{member.fullName}</p>
                      <p className="text-xs text-slate-500">{member.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-2">{member.role.name}</td>
                {canManage && (
                  <td className="px-4 py-2 text-right">
                    {canAssign(member.role) && (
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Change role for ${member.fullName}`}
                        className="whitespace-nowrap"
                        onClick={() => setMemberToChange(member)}
                      >
                        Change role
                      </Button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>
      {canManage && memberToChange && (
        <ChangeRoleDialog
          workspaceId={workspaceId}
          member={memberToChange}
          isCurrentUser={memberToChange.userId === currentUserId}
          onClose={() => setMemberToChange(null)}
        />
      )}
    </>
  )
}
