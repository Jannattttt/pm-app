import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { InvitationsSection } from '../components/InvitationsSection.tsx'
import { InviteMemberDialog } from '../components/InviteMemberDialog.tsx'
import { MembersSection } from '../components/MembersSection.tsx'

export function TeamsPage() {
  const { activeMembership, can } = useAccess()
  const { workspace } = activeMembership
  const canInvite = can('members:invite')
  const [isInviting, setIsInviting] = useState(false)

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Teams</h1>
          <p className="text-sm text-slate-600">People in {workspace.name} and their roles.</p>
        </div>
        {canInvite && (
          <Button onClick={() => setIsInviting(true)}>
            <UserPlus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Invite member
          </Button>
        )}
      </header>

      <MembersSection key={workspace.id} workspaceId={workspace.id} />
      {canInvite && <InvitationsSection key={`${workspace.id}-invitations`} workspaceId={workspace.id} />}
      {canInvite && isInviting && (
        <InviteMemberDialog workspace={workspace} onClose={() => setIsInviting(false)} />
      )}
    </div>
  )
}
