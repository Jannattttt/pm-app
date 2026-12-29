import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { AccessContext } from '../hooks/useAccess.ts'
import { accessService } from '../services/accessService.ts'
import { useActiveWorkspaceStore } from '../stores/activeWorkspaceStore.ts'
import type { Permission } from '../types.ts'
import { AccessLoading } from './AccessLoading.tsx'
import { AccessUnavailable } from './AccessUnavailable.tsx'

interface AccessProviderProps {
  userId: string
  onSignOut: () => void
  children: ReactNode
}

/** Renders the app only once the user's workspaces and permissions are known. */
export function AccessProvider({ userId, onSignOut, children }: AccessProviderProps) {
  const activeWorkspaceId = useActiveWorkspaceStore((state) => state.activeWorkspaceId)
  const { data: memberships, isError, refetch } = useQuery({
    queryKey: ['access', 'memberships', userId],
    queryFn: () => accessService.getMemberships(userId),
  })

  if (!memberships) {
    return isError ? (
      <AccessUnavailable
        title="We couldn't load your workspace"
        description="Check your connection and try again."
        onRetry={() => void refetch()}
        onSignOut={onSignOut}
      />
    ) : (
      <AccessLoading />
    )
  }

  if (memberships.length === 0) {
    return (
      <AccessUnavailable
        title="You don't belong to a workspace"
        description="Ask an administrator to invite you, or sign in with another account."
        onSignOut={onSignOut}
      />
    )
  }

  const activeMembership =
    memberships.find(({ workspace }) => workspace.id === activeWorkspaceId) ?? memberships[0]
  const can = (permission: Permission) => activeMembership.role.permissions.includes(permission)

  return (
    <AccessContext
      value={{
        memberships,
        activeMembership,
        can,
        canAssign: (role) => role.permissions.every(can),
      }}
    >
      {children}
    </AccessContext>
  )
}
