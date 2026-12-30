import { readMockAccessData } from '../../access/services/mockAccessData.ts'
import { issueService } from '../../issue/services/issueService.ts'
import { readMockProjects } from '../../project/services/mockProjectData.ts'
import type { Notification, SetReadRequest } from '../types.ts'
import { readMockNotifications, writeMockNotifications } from './mockNotificationData.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface NotificationService {
  /**
   * The person's notifications from one workspace, latest first. Those about a deleted issue or
   * project are left out. The backend should take the person from the session instead.
   */
  getNotifications(workspaceId: string, userId: string): Promise<Notification[]>
  setRead(request: SetReadRequest): Promise<void>
}

export const notificationService: NotificationService = {
  async getNotifications(workspaceId, userId) {
    const issues = await issueService.getIssues(workspaceId)
    const projects = readMockProjects().filter((project) => project.workspaceId === workspaceId)
    const people = readMockAccessData().members

    return readMockNotifications()
      .filter(({ recipientId }) => recipientId === userId)
      .flatMap((record): Notification[] => {
        const project = projects.find(({ id }) => id === record.projectId)
        if (!project) return []
        const actor = people.find((person) => person.userId === record.actorId)
        const base = {
          id: record.id,
          actor: { userId: record.actorId, fullName: actor?.fullName ?? 'Someone' },
          project: { id: project.id, name: project.name },
          createdAt: record.createdAt,
          isRead: record.isRead,
        }
        if (record.kind === 'project_added') return [{ ...base, kind: record.kind }]

        const issue = issues.find(({ id }) => id === record.issueId)
        if (!issue) return []
        const about = { ...base, issue: { key: issue.key, title: issue.title } }
        return record.kind === 'issue_assigned'
          ? [{ ...about, kind: record.kind }]
          : [{ ...about, kind: record.kind, status: record.status }]
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  async setRead({ notificationIds, isRead }) {
    writeMockNotifications(
      readMockNotifications().map((record) =>
        notificationIds.includes(record.id) ? { ...record, isRead } : record,
      ),
    )
  },
}
