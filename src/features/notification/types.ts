import type { IssueStatus } from '../issue/issueOptions.ts'
import type { IssuePerson } from '../issue/types.ts'

interface NotificationBase {
  id: string
  /** Who caused it. People are never notified about their own actions. */
  actor: IssuePerson
  project: { id: string; name: string }
  /** ISO 8601 timestamp. */
  createdAt: string
  isRead: boolean
}

interface NotificationIssue {
  key: string
  title: string
}

export type Notification = NotificationBase &
  (
    | { kind: 'issue_assigned'; issue: NotificationIssue }
    /** Sent to the assignee and the reporter. The status is the one chosen at that moment. */
    | { kind: 'issue_status_changed'; issue: NotificationIssue; status: IssueStatus }
    | { kind: 'project_added' }
  )

export type NotificationKind = Notification['kind']

export interface SetReadRequest {
  notificationIds: string[]
  isRead: boolean
}
