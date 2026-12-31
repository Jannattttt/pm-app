import type { Permission } from './types.ts'

/** How each permission is described when administrators edit a role. */
export const PERMISSION_DETAILS: Record<Permission, { label: string; description: string }> = {
  'workspace:create': {
    label: 'Create workspaces',
    description: 'Set up additional workspaces',
  },
  'workspace:manage': {
    label: 'Manage workspace',
    description: 'Open workspace settings, rename the workspace and edit roles',
  },
  'workspace:delete': {
    label: 'Delete workspace',
    description: 'Delete the workspace and everything in it',
  },
  'members:invite': {
    label: 'Invite members',
    description: 'Create and revoke invitations',
  },
  'members:manage': {
    label: 'Change member roles',
    description: 'Give people in the workspace a different role',
  },
  'project:create': {
    label: 'Create projects',
    description: 'Add projects to the workspace',
  },
  'project:manage': {
    label: 'Manage projects',
    description: 'Edit and delete projects, choose who is in them, and delete issues',
  },
  'issue:create': {
    label: 'Create and edit issues',
    description: 'Add issues to projects and change any issue',
  },
}
