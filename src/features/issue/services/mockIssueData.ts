import type { IssueDetails } from '../types.ts'

/**
 * Stand-in for the backend's issue tables, kept in localStorage. To start over, remove the
 * `pm-app-mock-issues` item. Delete this file when the API replaces the mock service.
 */
const STORAGE_KEY = 'pm-app-mock-issues'

export interface IssueRecord extends IssueDetails {
  id: string
  projectId: string
  number: number
  reporterId: string
  createdAt: string
  updatedAt: string
}

interface MockIssueData {
  issues: IssueRecord[]
  /** The last number used in each project, so deleting an issue never frees its ID. */
  lastNumbers: Partial<Record<string, number>>
}

function seedIssue(
  projectId: string,
  number: number,
  createdAt: string,
  details: Pick<IssueRecord, 'title' | 'type' | 'status' | 'priority' | 'assigneeId'> &
    Partial<IssueRecord>,
): IssueRecord {
  return {
    id: `${projectId}-${number}`,
    projectId,
    number,
    description: '',
    reporterId: 'user-manager',
    dueDate: null,
    createdAt,
    updatedAt: createdAt,
    ...details,
  }
}

const INITIAL_DATA: MockIssueData = {
  issues: [
    seedIssue('api-gateway', 1, '2026-12-07T09:00:00Z', {
      title: 'Route requests by API version',
      type: 'feature',
      status: 'done',
      priority: 'high',
      assigneeId: 'user-demo',
      updatedAt: '2026-12-16T15:20:00Z',
      dueDate: '2026-12-16',
    }),
    seedIssue('api-gateway', 2, '2026-12-14T10:30:00Z', {
      title: 'Rate limit login attempts',
      description:
        'Block an address for 15 minutes after 10 failed sign-ins.\n\nReturn a clear message so people know when to try again.',
      type: 'feature',
      status: 'in_progress',
      priority: 'urgent',
      assigneeId: 'user-demo',
      dueDate: '2026-12-29',
    }),
    seedIssue('api-gateway', 3, '2026-12-17T13:10:00Z', {
      title: 'Health check reports healthy during a restart',
      type: 'bug',
      status: 'in_review',
      priority: 'high',
      assigneeId: 'user-member',
      reporterId: 'user-demo',
      dueDate: '2026-12-31',
    }),
    seedIssue('api-gateway', 4, '2026-12-21T08:45:00Z', {
      title: 'Document the error response format',
      type: 'task',
      status: 'backlog',
      priority: 'low',
      assigneeId: null,
      reporterId: 'user-demo',
    }),
    seedIssue('billing-service', 1, '2026-12-10T11:00:00Z', {
      title: 'Send a receipt after each payment',
      type: 'feature',
      status: 'todo',
      priority: 'medium',
      assigneeId: 'user-demo',
      dueDate: '2027-01-06',
    }),
    seedIssue('billing-service', 2, '2026-12-22T14:25:00Z', {
      title: 'Invoice totals round differently from the checkout',
      type: 'bug',
      status: 'backlog',
      priority: 'high',
      assigneeId: 'user-manager',
      reporterId: 'user-demo',
    }),
    seedIssue('web-client', 1, '2026-12-11T09:40:00Z', {
      title: 'Support Internet Explorer',
      type: 'task',
      status: 'canceled',
      priority: 'low',
      assigneeId: null,
    }),
    seedIssue('web-client', 2, '2026-12-18T16:05:00Z', {
      title: 'Redesign the empty cart page',
      type: 'feature',
      status: 'todo',
      priority: 'medium',
      assigneeId: 'user-member',
      dueDate: '2027-01-14',
    }),
    seedIssue('web-client', 3, '2026-12-23T10:15:00Z', {
      title: 'Add keyboard shortcuts to the product list',
      type: 'feature',
      status: 'backlog',
      priority: 'medium',
      assigneeId: null,
    }),
  ],
  lastNumbers: { 'api-gateway': 4, 'billing-service': 2, 'web-client': 3 },
}

/** Data stored before due dates existed has none. */
type StoredIssueData = Omit<MockIssueData, 'issues'> & {
  issues: (Omit<IssueRecord, 'dueDate'> & Partial<Pick<IssueRecord, 'dueDate'>>)[]
}

export function readMockIssueData(): MockIssueData {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return INITIAL_DATA
  const data = JSON.parse(stored) as StoredIssueData
  return { ...data, issues: data.issues.map((issue) => ({ dueDate: null, ...issue })) }
}

export function writeMockIssueData(data: MockIssueData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}
