/** Actions the app can restrict. Add one here when a feature first needs it. */
export const PERMISSIONS = [
  'workspace:create',
  'workspace:manage',
  'workspace:delete',
  'members:invite',
  'members:manage',
  'project:create',
  'project:manage',
  'issue:create',
] as const

export type Permission = (typeof PERMISSIONS)[number]

/** Roles are data, so administrators can later create their own and change permissions. */
export interface Role {
  id: string
  name: string
  permissions: readonly Permission[]
  /** Built-in roles, such as Administrator, cannot be edited or deleted. */
  isProtected: boolean
}

/** A user's place in one workspace. The same user can hold different roles in others. */
export interface WorkspaceMembership {
  workspace: { id: string; name: string }
  role: Role
}
