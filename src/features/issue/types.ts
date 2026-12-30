import type { ProjectColor } from '../../lib/projectColors.ts'
import type { IssuePriority, IssueStatus, IssueType } from './issueOptions.ts'

/** What people can edit after creating an issue. */
export interface IssueDetails {
  title: string
  description: string
  type: IssueType
  status: IssueStatus
  priority: IssuePriority
  /** Must be a member of the issue's project when assigned. */
  assigneeId: string | null
  /** A calendar date such as "2026-12-30", the same day in every time zone. */
  dueDate: string | null
}

export interface IssuePerson {
  userId: string
  fullName: string
}

export interface Issue extends Omit<IssueDetails, 'assigneeId'> {
  id: string
  /** The project's key and a number, such as API-12. Unique in the workspace and never reused. */
  key: string
  project: { id: string; name: string; color: ProjectColor }
  assignee: IssuePerson | null
  reporter: IssuePerson
  /** ISO 8601 timestamps. */
  createdAt: string
  updatedAt: string
}

export interface CreateIssueRequest extends IssueDetails {
  projectId: string
  /** The backend should take this from the session instead. */
  reporterId: string
}
