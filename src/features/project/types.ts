import type { ProjectColor } from '../../lib/projectColors.ts'
import type { ProjectRole } from './projectRoles.ts'
import type { ProjectStatus } from './projectStatuses.ts'

/** What people can edit after creating a project. */
export interface ProjectDetails {
  name: string
  description: string
  color: ProjectColor
  status: ProjectStatus
}

export interface Project extends ProjectDetails {
  id: string
  /** Starts the ID of every issue in the project, such as API-12. Never changes. */
  key: string
  memberCount: number
}

export interface CreateProjectRequest extends ProjectDetails {
  key: string
  workspaceId: string
  /** Becomes the first member, as Project Lead. The backend should take this from the session instead. */
  creatorId: string
}

/** Gives a person a role in a project. */
export interface ProjectAssignment {
  userId: string
  role: ProjectRole
}

export interface ProjectMember extends ProjectAssignment {
  fullName: string
  email: string
}
