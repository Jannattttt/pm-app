import { useState } from 'react'
import { PersonSummary } from '../../../components/common/PersonSummary.tsx'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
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
                  <PersonSummary person={member} />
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
