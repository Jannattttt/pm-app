import { useUpdateProject } from '../hooks/useProjects.ts'
import type { Project } from '../types.ts'
import { ProjectFormDialog } from './ProjectFormDialog.tsx'

interface EditProjectDialogProps {
  workspaceId: string
  project: Project
  onClose: () => void
}

export function EditProjectDialog({ workspaceId, project, onClose }: EditProjectDialogProps) {
  const updateProject = useUpdateProject(workspaceId, project.id)

  return (
    <ProjectFormDialog
      title="Edit project"
      submitLabel="Save changes"
      project={project}
      isPending={updateProject.isPending}
      error={updateProject.error}
      onClearError={updateProject.reset}
      onClose={onClose}
      onSubmit={({ name, description, color, status }) =>
        updateProject.mutate({ name, description, color, status }, { onSuccess: onClose })
      }
    />
  )
}
