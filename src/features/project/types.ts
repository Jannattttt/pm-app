import type { ProjectColor } from '../../lib/projectColors.ts'

/** What people can edit after creating a project. */
export interface ProjectDetails {
  name: string
  description: string
  color: ProjectColor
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
  /** Becomes the first member. The backend should take this from the session instead. */
  creatorId: string
}

export interface ProjectMember {
  userId: string
  fullName: string
  email: string
}
