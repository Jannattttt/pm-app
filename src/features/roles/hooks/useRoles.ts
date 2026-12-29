import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { roleService } from '../services/roleService.ts'
import type { RoleDetails } from '../types.ts'

const rolesKey = (workspaceId: string) => ['roles', workspaceId]

export function useRoles(workspaceId: string) {
  return useQuery({
    queryKey: rolesKey(workspaceId),
    queryFn: () => roleService.getRoles(workspaceId),
  })
}

/** Refreshes everything that shows roles, including the signed-in user's own permissions. */
export function useRefreshRoles(workspaceId: string) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: rolesKey(workspaceId) }),
      queryClient.invalidateQueries({ queryKey: ['team', workspaceId] }),
      queryClient.invalidateQueries({ queryKey: ['access'] }),
    ])
}

/** Creates a role, or updates the one with the given ID. */
export function useSaveRole(workspaceId: string, roleId?: string) {
  const refreshRoles = useRefreshRoles(workspaceId)
  return useMutation({
    mutationFn: (details: RoleDetails) =>
      roleId === undefined
        ? roleService.createRole(workspaceId, details)
        : roleService.updateRole(workspaceId, roleId, details),
    onSuccess: refreshRoles,
  })
}

export function useDeleteRole(workspaceId: string) {
  const refreshRoles = useRefreshRoles(workspaceId)
  return useMutation({
    mutationFn: (roleId: string) => roleService.deleteRole(workspaceId, roleId),
    onSuccess: refreshRoles,
  })
}
