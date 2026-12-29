import { useNavigate } from 'react-router'
import { ConfirmDialog } from '../../../components/common/ConfirmDialog.tsx'
import { useDeleteProject } from '../hooks/useProjects.ts'
import type { Project } from '../types.ts'

interface DeleteProjectDialogProps {
  workspaceId: string
  project: Project
  onClose: () => void
}

export function DeleteProjectDialog({ workspaceId, project, onClose }: DeleteProjectDialogProps) {
  const navigate = useNavigate()
  const deleteProject = useDeleteProject(workspaceId, project.id, () =>
    // Rendered at once, so this page is gone before the project is removed from the list.
    navigate('/projects', { replace: true, flushSync: true }),
  )

  return (
    <ConfirmDialog
      title="Delete project?"
      confirmLabel="Delete project"
      loadingLabel="Deleting..."
      isPending={deleteProject.isPending}
      errorMessage={
        deleteProject.isError ? 'We could not delete the project. Please try again.' : undefined
      }
      onConfirm={() => deleteProject.mutate()}
      onClose={onClose}
    >
      <span className="font-medium">{project.name}</span> and all its issues will be deleted for
      everyone in the workspace. This cannot be undone.
    </ConfirmDialog>
  )
}
