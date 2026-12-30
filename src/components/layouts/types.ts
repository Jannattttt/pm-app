import type { To } from 'react-router'
import type { ProjectColor } from '../../lib/projectColors.ts'

export interface Workspace {
  id: string
  name: string
}

/** Whether a list has loaded. */
export type LoadStatus = 'pending' | 'error' | 'success'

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
  /** What the notification is about. */
  to: To
  /** ISO 8601 timestamp. */
  createdAt: string
  isRead: boolean
}

export interface BreadcrumbItem {
  label: string
  /** Omit for the current page. */
  href?: string
}
