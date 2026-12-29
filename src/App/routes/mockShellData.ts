import type { NotificationItem } from '../../components/layouts/types.ts'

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
