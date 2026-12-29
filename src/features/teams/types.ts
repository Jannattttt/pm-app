import type { Role } from '../access/types.ts'

interface RoleSummary {
  id: string
  name: string
}

export interface WorkspaceMember {
  userId: string
  fullName: string
  email: string
  role: Role
}

export interface Invitation {
  id: string
  email: string
  role: RoleSummary
  /** Identifies the invitation in its link. */
  token: string
  /** ISO 8601 timestamp. */
  expiresAt: string
}

export interface ChangeMemberRoleRequest {
  workspaceId: string
  userId: string
  roleId: string
}

export interface InviteMemberRequest {
  workspaceId: string
  email: string
  roleId: string
}
