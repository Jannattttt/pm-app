import { useAccess } from '../../access/hooks/useAccess.ts'
import { RolesSection } from '../../roles/components/RolesSection.tsx'

export function WorkspacePage() {
  const { workspace } = useAccess().activeMembership

  return (
    <div className="space-y-8 p-4 md:p-5 lg:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace</h1>
        <p className="text-sm text-slate-600">Manage what people can do in {workspace.name}.</p>
      </header>
      <RolesSection key={workspace.id} workspaceId={workspace.id} />
    </div>
  )
}
