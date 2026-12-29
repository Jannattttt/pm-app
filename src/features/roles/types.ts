import type { Permission, Role } from '../access/types.ts'

export interface WorkspaceRole extends Role {
  memberCount: number
}

export interface RoleDetails {
  name: string
  permissions: Permission[]
}
