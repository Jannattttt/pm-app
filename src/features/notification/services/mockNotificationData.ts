import { useSessionStore } from '../../auth/stores/sessionStore.ts'
import type { IssueStatus } from '../../issue/issueOptions.ts'

/**
 * Stand-in for the backend's notification table, kept in localStorage. To start over, remove the
 * `pm-app-mock-notifications` item. Delete this file when the API replaces the mock services.
 */
const STORAGE_KEY = 'pm-app-mock-notifications'

type NotificationEvent = { projectId: string } & (
  | { kind: 'issue_assigned'; issueId: string }
  | { kind: 'issue_status_changed'; issueId: string; status: IssueStatus }
  | { kind: 'project_added' }
)

export type NotificationRecord = NotificationEvent & {
  id: string
  recipientId: string
  actorId: string
  createdAt: string
  isRead: boolean
}

const INITIAL_NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'notification-1',
    kind: 'project_added',
    recipientId: 'user-demo',
    actorId: 'user-manager',
    projectId: 'billing-service',
    createdAt: '2026-12-09T08:30:00Z',
    isRead: true,
  },
  {
    id: 'notification-2',
    kind: 'issue_assigned',
    recipientId: 'user-demo',
    actorId: 'user-manager',
    projectId: 'billing-service',
    issueId: 'billing-service-1',
    createdAt: '2026-12-10T11:00:00Z',
    isRead: true,
  },
  {
    id: 'notification-3',
    kind: 'issue_status_changed',
    recipientId: 'user-demo',
    actorId: 'user-member',
    projectId: 'api-gateway',
    issueId: 'api-gateway-3',
    status: 'in_review',
    createdAt: '2026-12-28T16:40:00Z',
    isRead: false,
  },
  {
    id: 'notification-4',
    kind: 'issue_assigned',
    recipientId: 'user-demo',
    actorId: 'user-manager',
    projectId: 'api-gateway',
    issueId: 'api-gateway-2',
    createdAt: '2026-12-29T09:15:00Z',
    isRead: false,
  },
]

export function readMockNotifications(): NotificationRecord[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? (JSON.parse(stored) as NotificationRecord[]) : INITIAL_NOTIFICATIONS
}

export function writeMockNotifications(notifications: NotificationRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications))
}

/**
 * Notifies each person once, except the one signed in, who caused the event. The backend creates
 * notifications itself, together with the change they are about.
 */
export function addMockNotifications(recipientIds: (string | null)[], event: NotificationEvent) {
  const actorId = useSessionStore.getState().session?.user.id
  if (!actorId) return
  const recipients = [...new Set(recipientIds)].filter((id) => id !== null && id !== actorId)
  if (recipients.length === 0) return
  writeMockNotifications([
    ...readMockNotifications(),
    ...recipients.map((recipientId) => ({
      ...event,
      id: crypto.randomUUID(),
      recipientId: recipientId as string,
      actorId,
      createdAt: new Date().toISOString(),
      isRead: false,
    })),
  ])
}
