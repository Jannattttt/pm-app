import type {
  NotificationItem,
  ProjectSummary,
} from '../../components/layouts/types.ts'

/** Projects by workspace ID. Mobile Team has none, which shows the empty state. */
export const MOCK_PROJECTS: Record<string, ProjectSummary[]> = {
  'ws-platform': [
    { id: 'api-gateway', name: 'API Gateway', color: 'indigo' },
    { id: 'billing-service', name: 'Billing Service', color: 'emerald' },
    { id: 'web-client', name: 'Web Client', color: 'amber' },
  ],
}

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notification-1',
    message: 'You were assigned "Rate limit login attempts"',
    createdAt: '2026-12-29T09:15:00Z',
    isRead: false,
  },
  {
    id: 'notification-2',
    message: 'Sprint 12 was completed in API Gateway',
    createdAt: '2026-12-28T16:40:00Z',
    isRead: true,
  },
]

export const MOCK_MY_ISSUES_COUNT = 4
