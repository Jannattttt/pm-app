import { ConfirmDialog } from '../../../components/common/ConfirmDialog.tsx'
import { useRemoveProjectMember } from '../hooks/useProjects.ts'
import type { Project, ProjectMember } from '../types.ts'

interface RemoveProjectMemberDialogProps {
  workspaceId: string
  project: Project
  member: ProjectMember
  onClose: () => void
}

export function RemoveProjectMemberDialog({
  workspaceId,
  project,
  member,
  onClose,
}: RemoveProjectMemberDialogProps) {
  const removeMember = useRemoveProjectMember(workspaceId, project.id)

  return (
    <ConfirmDialog
      title="Remove from project?"
      confirmLabel="Remove"
      loadingLabel="Removing..."
      isPending={removeMember.isPending}
      errorMessage={
        removeMember.isError ? 'We could not remove this person. Please try again.' : undefined
      }
      onConfirm={() => removeMember.mutate(member.userId, { onSuccess: onClose })}
      onClose={onClose}
    >
      <span className="font-medium">{member.fullName}</span> will leave {project.name} but stay in
      the workspace.
    </ConfirmDialog>
  )
}
