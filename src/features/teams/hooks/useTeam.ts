import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRefreshRoles } from '../../roles/hooks/useRoles.ts'
import { teamService } from '../services/teamService.ts'
import type { ChangeMemberRoleRequest, InviteMemberRequest } from '../types.ts'

const invitationsKey = (workspaceId: string) => ['team', workspaceId, 'invitations']

export function useMembers(workspaceId: string) {
  return useQuery({
    queryKey: ['team', workspaceId, 'members'],
    queryFn: () => teamService.getMembers(workspaceId),
  })
}

export function useInvitations(workspaceId: string) {
  return useQuery({
    queryKey: invitationsKey(workspaceId),
    queryFn: () => teamService.getInvitations(workspaceId),
  })
}

export function useChangeMemberRole(workspaceId: string) {
  const refreshRoles = useRefreshRoles(workspaceId)
  return useMutation({
    mutationFn: (request: Omit<ChangeMemberRoleRequest, 'workspaceId'>) =>
      teamService.changeMemberRole({ ...request, workspaceId }),
    onSuccess: refreshRoles,
  })
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: Omit<InviteMemberRequest, 'workspaceId'>) =>
      teamService.inviteMember({ ...request, workspaceId }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invitationsKey(workspaceId) }),
  })
}

export function useRevokeInvitation(workspaceId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (invitationId: string) => teamService.revokeInvitation(invitationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: invitationsKey(workspaceId) }),
  })
}
