import { useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { useChangeProjectRole } from '../hooks/useProjects.ts'
import type { ProjectRole } from '../projectRoles.ts'
import type { Project, ProjectMember } from '../types.ts'
import { ProjectRoleOptions } from './ProjectRoleOptions.tsx'

interface ChangeProjectRoleDialogProps {
  workspaceId: string
  project: Project
  member: ProjectMember
  onClose: () => void
}

export function ChangeProjectRoleDialog({
  workspaceId,
  project,
  member,
  onClose,
}: ChangeProjectRoleDialogProps) {
  const [role, setRole] = useState(member.role)
  const changeRole = useChangeProjectRole(workspaceId, project.id)

  return (
    <Dialog
      label="Change project role"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form
        className="space-y-4 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          changeRole.mutate({ userId: member.userId, role }, { onSuccess: onClose })
        }}
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">Change project role</h2>
          <p className="text-sm text-slate-600">
            Choose what {member.fullName} is responsible for in {project.name}. This does not change
            what they can access.
          </p>
        </div>
        <FormField
          label="Project Role"
          error={
            changeRole.isError ? 'We could not change the role. Please try again.' : undefined
          }
        >
          {(controlProps) => (
            <Select
              {...controlProps}
              value={role}
              disabled={changeRole.isPending}
              onChange={(event) => {
                changeRole.reset()
                setRole(event.target.value as ProjectRole)
              }}
            >
              <ProjectRoleOptions />
            </Select>
          )}
        </FormField>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={role === member.role}
            isLoading={changeRole.isPending}
            loadingLabel="Saving..."
          >
            Save role
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
