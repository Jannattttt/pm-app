import type { ProjectColor } from '../../lib/projectColors.ts'

export interface Workspace {
  id: string
  name: string
}

/** Whether the list has loaded. */
export type ProjectsStatus = 'pending' | 'error' | 'success'

export interface ProjectSummary {
  id: string
  name: string
  color: ProjectColor
}

export interface UserProfile {
  id: string
  fullName: string
  email: string
}

export interface NotificationItem {
  id: string
  message: string
  /** ISO 8601 timestamp. */
  createdAt: string
  isRead: boolean
}

export interface BreadcrumbItem {
  label: string
  /** Omit for the current page. */
  href?: string
}
