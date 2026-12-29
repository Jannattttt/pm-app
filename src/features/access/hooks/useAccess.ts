import { createContext, useContext } from 'react'
import type { Permission, Role, WorkspaceMembership } from '../types.ts'

export interface Access {
  memberships: WorkspaceMembership[]
  activeMembership: WorkspaceMembership
  /** Whether the user's role in the active workspace grants a permission. */
  can: (permission: Permission) => boolean
  /** Whether the user may give a role to others. Nobody can grant more access than they have. */
  canAssign: (role: Role) => boolean
}

export const AccessContext = createContext<Access | null>(null)

/**
 * The signed-in user's workspaces and permissions. This only decides what the interface shows:
 * the API must enforce the same permissions on every request.
 */
export function useAccess(): Access {
  const access = useContext(AccessContext)
  if (!access) throw new Error('useAccess must be used inside AccessProvider')
  return access
}
