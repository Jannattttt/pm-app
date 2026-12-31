import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { useAccess } from '../../access/hooks/useAccess.ts'
import { RolesSection } from '../../roles/components/RolesSection.tsx'
import { DeleteWorkspaceDialog } from '../components/DeleteWorkspaceDialog.tsx'
import { WorkspaceNameForm } from '../components/WorkspaceNameForm.tsx'

const CARD_CLASSES =
  'max-w-lg space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-6'

export function WorkspacePage() {
  const { can, memberships, activeMembership } = useAccess()
  const { workspace } = activeMembership
  const [isDeleting, setIsDeleting] = useState(false)
  const isOnlyWorkspace = memberships.length === 1

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace</h1>
        <p className="text-sm break-words text-slate-600">
          Manage {workspace.name} and what people can do in it.
        </p>
      </header>
      <section aria-labelledby="general-heading" className={CARD_CLASSES}>
        <div className="space-y-1">
          <h2 id="general-heading" className="text-sm font-semibold text-slate-900">
            General
          </h2>
          <p className="text-sm text-slate-600">Everyone in the workspace sees its name.</p>
        </div>
        <WorkspaceNameForm key={workspace.id} workspace={workspace} />
      </section>
      <RolesSection key={workspace.id} workspaceId={workspace.id} />
      {can('workspace:delete') && (
        <section aria-labelledby="delete-heading" className={CARD_CLASSES}>
          <div className="space-y-1">
            <h2 id="delete-heading" className="text-sm font-semibold text-slate-900">
              Delete workspace
            </h2>
            <p className="text-sm text-slate-600">
              {isOnlyWorkspace
                ? 'This is your only workspace, so you cannot delete it. Create or join another one first.'
                : 'Deletes its projects, issues, roles and invitations for everyone.'}
            </p>
          </div>
          {!isOnlyWorkspace && (
            <Button variant="destructive" onClick={() => setIsDeleting(true)}>
              Delete workspace
            </Button>
          )}
        </section>
      )}
      {isDeleting && (
        <DeleteWorkspaceDialog workspace={workspace} onClose={() => setIsDeleting(false)} />
      )}
    </div>
  )
}
