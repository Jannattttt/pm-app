import type { Project, ProjectAssignment } from '../types.ts'

/**
 * Stand-in for the backend's project tables, kept in localStorage. To start over, remove the
 * `pm-app-mock-projects` item. Delete this file when the API replaces the mock service.
 */
const STORAGE_KEY = 'pm-app-mock-projects'

export interface ProjectRecord extends Omit<Project, 'memberCount'> {
  workspaceId: string
  members: ProjectAssignment[]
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
    status: 'in_progress',
    members: [
      { userId: 'user-demo', role: 'lead' },
      { userId: 'user-manager', role: 'qa' },
      { userId: 'user-member', role: 'developer' },
    ],
  },
  {
    id: 'billing-service',
    workspaceId: 'ws-platform',
    key: 'BILL',
    name: 'Billing Service',
    description: 'Subscriptions, invoices and payments.',
    color: 'emerald',
    status: 'on_hold',
    members: [
      { userId: 'user-demo', role: 'developer' },
      { userId: 'user-manager', role: 'lead' },
    ],
  },
  {
    id: 'web-client',
    workspaceId: 'ws-platform',
    key: 'WEB',
    name: 'Web Client',
    description: 'The browser app that customers use.',
    color: 'amber',
    status: 'planning',
    members: [
      { userId: 'user-manager', role: 'lead' },
      { userId: 'user-member', role: 'designer' },
    ],
  },
]

/** Data stored before project roles existed only listed member IDs. Older data has no status. */
type StoredProject = Omit<ProjectRecord, 'members' | 'status'> & {
  status?: ProjectRecord['status']
  members?: ProjectAssignment[]
  memberIds?: string[]
}

export function readMockProjects(): ProjectRecord[] {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return INITIAL_PROJECTS
  return (JSON.parse(stored) as StoredProject[]).map(({ memberIds = [], ...project }) => ({
    ...project,
    status:
      project.status ??
      INITIAL_PROJECTS.find(({ id }) => id === project.id)?.status ??
      'planning',
    members: project.members ?? memberIds.map((userId) => ({ userId, role: 'developer' })),
  }))
}

export function writeMockProjects(projects: ProjectRecord[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
}
