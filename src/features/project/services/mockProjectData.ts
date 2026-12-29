import type { Project } from '../types.ts'

/**
 * Stand-in for the backend's project tables, kept in localStorage. To start over, remove the
 * `pm-app-mock-projects` item. Delete this file when the API replaces the mock service.
 */
const STORAGE_KEY = 'pm-app-mock-projects'

export interface ProjectRecord extends Omit<Project, 'memberCount'> {
  workspaceId: string
  memberIds: string[]
}

/** Mobile Team has no projects, which shows the empty state. */
const INITIAL_PROJECTS: ProjectRecord[] = [
  {
    id: 'api-gateway',
    workspaceId: 'ws-platform',
    key: 'API',
    name: 'API Gateway',
    description: 'Routing, authentication and rate limits for every public API.',
    color: 'indigo',
    memberIds: ['user-demo', 'user-manager', 'user-member'],
  },
  {
    id: 'billing-service',
    workspaceId: 'ws-platform',
    key: 'BILL',
    name: 'Billing Service',
    description: 'Subscriptions, invoices and payments.',
    color: 'emerald',
    memberIds: ['user-demo', 'user-manager'],
  },
  {
    id: 'web-client',
    workspaceId: 'ws-platform',
    key: 'WEB',
    name: 'Web Client',
    description: 'The browser app that customers use.',
    color: 'amber',
    memberIds: ['user-manager', 'user-member'],
  },
]

export function readMockProjects(): ProjectRecord[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? (JSON.parse(stored) as ProjectRecord[]) : INITIAL_PROJECTS
}

export function writeMockProjects(projects: ProjectRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}
