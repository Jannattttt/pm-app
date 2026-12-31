import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useActiveWorkspaceStore } from '../../access/stores/activeWorkspaceStore.ts'
import type { WorkspaceMembership } from '../../access/types.ts'
import { workspaceService } from '../services/workspaceService.ts'
import type {
  CreateWorkspaceRequest,
  DeleteWorkspaceRequest,
  RenameWorkspaceRequest,
} from '../types.ts'

/** Finishes once the new workspace is in the person's list, so it can be opened right away. */
export function useCreateWorkspace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateWorkspaceRequest) => workspaceService.createWorkspace(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['access'] }),
  })
}

export function useRenameWorkspace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: RenameWorkspaceRequest) => workspaceService.renameWorkspace(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['access'] }),
  })
}

/**
 * Switches to the person's first other workspace. Runs `leavePage` before that, since the other
 * workspace may not let them see the current page.
 */
export function useDeleteWorkspace(leavePage: () => void | Promise<void>) {
  const queryClient = useQueryClient()
  const setActiveWorkspaceId = useActiveWorkspaceStore((state) => state.setActiveWorkspaceId)
  return useMutation({
    mutationFn: (request: DeleteWorkspaceRequest) => workspaceService.deleteWorkspace(request),
    onSuccess: async (_, { workspaceId }) => {
      await leavePage()
      queryClient.setQueriesData<WorkspaceMembership[]>(
        { queryKey: ['access', 'memberships'] },
        (memberships) => memberships?.filter(({ workspace }) => workspace.id !== workspaceId),
      )
      setActiveWorkspaceId(null)
      await queryClient.invalidateQueries({ queryKey: ['access'] })
    },
  })
}
