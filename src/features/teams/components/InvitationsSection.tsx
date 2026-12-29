import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { useInvitations } from '../hooks/useTeam.ts'
import type { Invitation } from '../types.ts'
import { CopyInvitationLink } from './CopyInvitationLink.tsx'
import { RevokeInvitationDialog } from './RevokeInvitationDialog.tsx'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

export function InvitationsSection({ workspaceId }: { workspaceId: string }) {
  const [invitationToRevoke, setInvitationToRevoke] = useState<Invitation | null>(null)

  return (
    <>
      <QuerySection
        title="Pending invitations"
        query={useInvitations(workspaceId)}
        emptyMessage="No pending invitations."
      >
        {(invitations) => (
          <DataTable
            label="Pending invitations"
            columns={['Email', 'Role', 'Expires', <span className="sr-only">Actions</span>]}
          >
            {invitations.map((invitation) => (
              <tr key={invitation.id} className="hover:bg-slate-50">
                <td className="px-4 py-2 font-medium text-slate-900">{invitation.email}</td>
                <td className="px-4 py-2 whitespace-nowrap">{invitation.role.name}</td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <time dateTime={invitation.expiresAt}>
                    {dateFormatter.format(new Date(invitation.expiresAt))}
                  </time>
                </td>
                <td className="px-4 py-2">
                  <div className="flex justify-end gap-2 whitespace-nowrap">
                    <CopyInvitationLink invitation={invitation} />
                    <Button
                      variant="outline"
                      size="toolbar"
                      aria-label={`Revoke invitation for ${invitation.email}`}
                      onClick={() => setInvitationToRevoke(invitation)}
                    >
                      Revoke
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>
      {invitationToRevoke && (
        <RevokeInvitationDialog
          workspaceId={workspaceId}
          invitation={invitationToRevoke}
          onClose={() => setInvitationToRevoke(null)}
        />
      )}
    </>
  )
}
