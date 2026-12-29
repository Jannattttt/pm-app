import { useNavigate } from 'react-router'
import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import { useCreateProject } from '../hooks/useProjects.ts'
import { ProjectFormDialog } from './ProjectFormDialog.tsx'

interface CreateProjectDialogProps {
  workspaceId: string
  onClose: () => void
}

/** Creates a project and opens its page. */
export function CreateProjectDialog({ workspaceId, onClose }: CreateProjectDialogProps) {
  const navigate = useNavigate()
  const creatorId = useSessionStore((state) => state.session?.user.id)
  const createProject = useCreateProject(workspaceId)
  if (!creatorId) return null

  return (
    <ProjectFormDialog
      title="New project"
      submitLabel="Create project"
      isPending={createProject.isPending}
      error={createProject.error}
      onClearError={createProject.reset}
      onClose={onClose}
      onSubmit={(values) =>
        createProject.mutate(
          { ...values, creatorId },
          {
            onSuccess: ({ id }) => {
              onClose()
              void navigate(`/projects/${id}`)
            },
          },
        )
      }
    />
  )
}
