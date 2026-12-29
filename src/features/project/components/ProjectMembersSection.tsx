import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { PersonSummary } from '../../../components/common/PersonSummary.tsx'
import { QuerySection } from '../../../components/common/QuerySection.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { DataTable } from '../../../components/ui/DataTable.tsx'
import { useProjectMembers } from '../hooks/useProjects.ts'
import type { Project, ProjectMember } from '../types.ts'
import { AddProjectMemberDialog } from './AddProjectMemberDialog.tsx'
import { RemoveProjectMemberDialog } from './RemoveProjectMemberDialog.tsx'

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
  const [isAdding, setIsAdding] = useState(false)
  const [memberToRemove, setMemberToRemove] = useState<ProjectMember | null>(null)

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
              onClick={() => setIsAdding(true)}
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
            columns={['Name', ...(canManage ? [<span className="sr-only">Actions</span>] : [])]}
          >
            {people.map((person) => (
              <tr key={person.userId} className="hover:bg-slate-50">
                <td className="px-4 py-2">
                  <PersonSummary person={person} />
                </td>
                {canManage && (
                  <td className="px-4 py-2 text-right">
                    <Button
                      variant="outline"
                      size="toolbar"
                      aria-label={`Remove ${person.fullName}`}
                      onClick={() => setMemberToRemove(person)}
                    >
                      Remove
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </DataTable>
        )}
      </QuerySection>
      {canManage && isAdding && members.data && (
        <AddProjectMemberDialog
          workspaceId={workspaceId}
          project={project}
          currentMembers={members.data}
          onClose={() => setIsAdding(false)}
        />
      )}
      {canManage && memberToRemove && (
        <RemoveProjectMemberDialog
          workspaceId={workspaceId}
          project={project}
          member={memberToRemove}
          onClose={() => setMemberToRemove(null)}
        />
      )}
    </>
  )
}
