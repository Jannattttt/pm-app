import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Button } from '../../../components/ui/Button.tsx'
import { Dialog } from '../../../components/ui/Dialog.tsx'
import { FormField } from '../../../components/ui/FormField.tsx'
import { Select } from '../../../components/ui/Select.tsx'
import { useMembers } from '../../teams/hooks/useTeam.ts'
import { useAddProjectMember } from '../hooks/useProjects.ts'
import {
  addMemberSchema,
  type AddMemberFormInput,
  type AddMemberFormValues,
} from '../schemas/projectSchemas.ts'
import type { Project, ProjectMember } from '../types.ts'
import { ProjectRoleOptions } from './ProjectRoleOptions.tsx'

interface AddProjectMemberDialogProps {
  workspaceId: string
  project: Project
  currentMembers: ProjectMember[]
  onClose: () => void
}

export function AddProjectMemberDialog({
  workspaceId,
  project,
  currentMembers,
  onClose,
}: AddProjectMemberDialogProps) {
  const addMember = useAddProjectMember(workspaceId, project.id)
  const { data: workspaceMembers, isError } = useMembers(workspaceId)
  const candidates = workspaceMembers?.filter(
    ({ userId }) => !currentMembers.some((member) => member.userId === userId),
  )
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddMemberFormInput, unknown, AddMemberFormValues>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: { userId: '', role: '' },
  })

  let placeholder = 'Loading people...'
  if (isError) placeholder = 'People could not be loaded'
  if (candidates) {
    placeholder = candidates.length > 0 ? 'Choose a person' : 'Everyone is already in this project'
  }

  return (
    <Dialog
      label="Add member"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-xl border border-slate-200 bg-white shadow-lg"
    >
      <form
        noValidate
        className="space-y-4 p-6"
        onSubmit={handleSubmit((values) => addMember.mutate(values, { onSuccess: onClose }))}
      >
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-slate-900">Add member</h2>
          <p className="text-sm text-slate-600">
            Add someone from this workspace to {project.name}.
          </p>
        </div>
        {addMember.isError && (
          <p
            role="alert"
            className="rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            We could not add this person. Please try again.
          </p>
        )}
        <FormField label="Person" error={errors.userId?.message}>
          {(controlProps) => (
            <Select
              {...controlProps}
              {...register('userId')}
              disabled={addMember.isPending || !candidates?.length}
            >
              <option value="">{placeholder}</option>
              {candidates?.map(({ userId, fullName, email }) => (
                <option key={userId} value={userId}>
                  {fullName} ({email})
                </option>
              ))}
            </Select>
          )}
        </FormField>
        <FormField label="Project Role" error={errors.role?.message}>
          {(controlProps) => (
            <Select
              {...controlProps}
              {...register('role')}
              disabled={addMember.isPending || !candidates?.length}
            >
              <option value="">Choose a role</option>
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
            disabled={!candidates?.length}
            isLoading={addMember.isPending}
            loadingLabel="Adding..."
          >
            Add to project
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
