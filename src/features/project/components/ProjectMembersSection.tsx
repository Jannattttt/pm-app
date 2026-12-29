import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { PersonSummary } from '../../../components/common/PersonSummary.tsx'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { useProjectMembers } from '../hooks/useProjects.ts'
import { PROJECT_ROLE_LABELS } from '../projectRoles.ts'
import type { Project, ProjectMember } from '../types.ts'
import { AddProjectMemberDialog } from './AddProjectMemberDialog.tsx'
import { ChangeProjectRoleDialog } from './ChangeProjectRoleDialog.tsx'
import { RemoveProjectMemberDialog } from './RemoveProjectMemberDialog.tsx'

type OpenDialog = { type: 'add' } | { type: 'changeRole' | 'remove'; member: ProjectMember }

interface ProjectMembersSectionProps {
  workspaceId: string
  project: Project
  canManage: boolean
}

export function ProjectMembersSection({
  workspaceId,
  project,
  canManage,
}: ProjectMembersSectionProps) {
  const members = useProjectMembers(workspaceId, project.id)
  const [openDialog, setOpenDialog] = useState<OpenDialog | null>(null)
  const dialogProps = { workspaceId, project, onClose: () => setOpenDialog(null) }

  return (
    <>
      <QuerySection
        title="Members"
        query={members}
        emptyMessage="Nobody is in this project yet."
        action={
          canManage && (
            <Button
              variant="outline"
              size="toolbar"
              disabled={!members.data}
              onClick={() => setOpenDialog({ type: 'add' })}
            >
              <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              Add member
            </Button>
          )
        }
      >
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
                <td className="px-4 py-2 whitespace-nowrap">{PROJECT_ROLE_LABELS[person.role]}</td>
                {canManage && (
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Change project role for ${person.fullName}`}
                        className="whitespace-nowrap"
                        onClick={() => setOpenDialog({ type: 'changeRole', member: person })}
                      >
                        Change role
                      </Button>
                      <Button
                        variant="outline"
                        size="toolbar"
                        aria-label={`Remove ${person.fullName}`}
                        onClick={() => setOpenDialog({ type: 'remove', member: person })}
                      >
                        Remove
                      </Button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>
      {canManage && openDialog?.type === 'add' && members.data && (
        <AddProjectMemberDialog {...dialogProps} currentMembers={members.data} />
      )}
      {canManage && openDialog?.type === 'changeRole' && (
        <ChangeProjectRoleDialog {...dialogProps} member={openDialog.member} />
      )}
      {canManage && openDialog?.type === 'remove' && (
        <RemoveProjectMemberDialog {...dialogProps} member={openDialog.member} />
      )}
    </>
  )
}
