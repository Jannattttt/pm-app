import { Pencil, UserMinus } from 'lucide-react'
import { useState } from 'react'
import { PersonSummary } from '../../../components/common/PersonSummary.tsx'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { Drawer } from '../../../components/ui/Drawer.tsx'
import { useProjectMembers } from '../hooks/useProjects.ts'
import { PROJECT_ROLE_LABELS } from '../projectRoles.ts'
import type { Project, ProjectMember } from '../types.ts'
import { ChangeProjectRoleDialog } from './ChangeProjectRoleDialog.tsx'
import { RemoveProjectMemberDialog } from './RemoveProjectMemberDialog.tsx'

interface ProjectMembersDrawerProps {
  workspaceId: string
  project: Project
  canManage: boolean
  onClose: () => void
}

/** Everyone in the project, over the current page. */
export function ProjectMembersDrawer({
  workspaceId,
  project,
  canManage,
  onClose,
}: ProjectMembersDrawerProps) {
  const members = useProjectMembers(workspaceId, project.id)
  const [openDialog, setOpenDialog] = useState<{
    type: 'changeRole' | 'remove'
    member: ProjectMember
  } | null>(null)
  const dialogProps = { workspaceId, project, onClose: () => setOpenDialog(null) }

  return (
    <Drawer
      label="Project members"
      closeLabel="Close members"
      onClose={onClose}
      header={<span className="truncate text-sm text-slate-600">{project.name}</span>}
    >
      <QuerySection title="Members" query={members} emptyMessage="Nobody is in this project yet.">
        {(people) => (
          <DataTable
            label="Project members"
            columns={[
              'Name',
              'Project role',
              ...(canManage ? [<span className="sr-only">Actions</span>] : []),
            ]}
          >
            {people.map((person) => (
              <tr key={person.userId} className="hover:bg-slate-50">
                <td className="px-4 py-2">
                  <PersonSummary person={person} />
                </td>
                <td className="px-4 py-2">{PROJECT_ROLE_LABELS[person.role]}</td>
                {canManage && (
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Change project role for ${person.fullName}`}
                        title="Change role"
                        onClick={() => setOpenDialog({ type: 'changeRole', member: person })}
                      >
                        <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </Button>
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Remove ${person.fullName}`}
                        title="Remove"
                        onClick={() => setOpenDialog({ type: 'remove', member: person })}
                      >
                        <UserMinus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>
      {canManage && openDialog?.type === 'changeRole' && (
        <ChangeProjectRoleDialog {...dialogProps} member={openDialog.member} />
      )}
      {canManage && openDialog?.type === 'remove' && (
        <RemoveProjectMemberDialog {...dialogProps} member={openDialog.member} />
      )}
    </Drawer>
  )
}
