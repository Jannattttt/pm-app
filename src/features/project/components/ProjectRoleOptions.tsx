import { PROJECT_ROLE_LABELS, PROJECT_ROLES } from '../projectRoles.ts'

/** The project roles, for use inside a `Select`. */
export function ProjectRoleOptions() {
  return PROJECT_ROLES.map((role) => (
    <option key={role} value={role}>
      {PROJECT_ROLE_LABELS[role]}
    </option>
  ))
}
