import { useMutation, useQueryClient } from '@tanstack/react-query'
import { workspaceService } from '../services/workspaceService.ts'
import type { CreateWorkspaceRequest } from '../types.ts'

/** Finishes once the new workspace is in the person's list, so it can be opened right away. */
export function useCreateWorkspace() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateWorkspaceRequest) => workspaceService.createWorkspace(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['access'] }),
  })
}
