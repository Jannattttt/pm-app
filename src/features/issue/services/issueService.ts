import { readMockAccessData } from '../../access/services/mockAccessData.ts'
import { addMockNotifications } from '../../notification/services/mockNotificationData.ts'
import { readMockProjects, type ProjectRecord } from '../../project/services/mockProjectData.ts'
import type { CreateIssueRequest, Issue, IssueDetails, IssuePerson } from '../types.ts'
import { readMockIssueData, writeMockIssueData, type IssueRecord } from './mockIssueData.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface IssueService {
  /** Every issue in the workspace, newest first. Deleting a project also deletes its issues. */
  getIssues(workspaceId: string): Promise<Issue[]>
  createIssue(request: CreateIssueRequest): Promise<Issue>
  /** Changes only the given details, so people can edit different ones at the same time. */
  updateIssue(issueId: string, changes: Partial<IssueDetails>): Promise<Issue>
  deleteIssue(issueId: string): Promise<void>
}

const MOCK_LATENCY_MS = import.meta.env.MODE === 'test' ? 0 : 400

function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS))
}

function findPerson(userId: string): IssuePerson {
  const person = readMockAccessData().members.find((member) => member.userId === userId)
  return { userId, fullName: person?.fullName ?? 'Unknown person' }
}

function findProject(projectId: string): ProjectRecord {
  const project = readMockProjects().find(({ id }) => id === projectId)
  if (!project) throw new Error(`Unknown project: ${projectId}`)
  return project
}

function toIssue(record: IssueRecord, project: ProjectRecord): Issue {
  const { id, title, description, type, status, priority, dueDate, createdAt, updatedAt } = record
  return {
    id,
    key: `${project.key}-${record.number}`,
    title,
    description,
    type,
    status,
    priority,
    dueDate,
    project: { id: project.id, name: project.name, color: project.color },
    assignee: record.assigneeId === null ? null : findPerson(record.assigneeId),
    reporter: findPerson(record.reporterId),
    createdAt,
    updatedAt,
  }
}

function assertCanBeAssigned(project: ProjectRecord, assigneeId: string | null) {
  if (assigneeId !== null && !project.members.some(({ userId }) => userId === assigneeId)) {
    throw new Error('The assignee must be a member of the project')
  }
}

export const issueService: IssueService = {
  async getIssues(workspaceId) {
    await simulateLatency()
    const projects = readMockProjects().filter((project) => project.workspaceId === workspaceId)
    return readMockIssueData()
      .issues.flatMap((record) => {
        const project = projects.find(({ id }) => id === record.projectId)
        return project ? [toIssue(record, project)] : []
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  async createIssue(request) {
    await simulateLatency()
    const project = findProject(request.projectId)
    assertCanBeAssigned(project, request.assigneeId)
    const { issues, lastNumbers } = readMockIssueData()
    const number = (lastNumbers[project.id] ?? 0) + 1
    const now = new Date().toISOString()
    const record = { ...request, id: crypto.randomUUID(), number, createdAt: now, updatedAt: now }
    writeMockIssueData({
      issues: [...issues, record],
      lastNumbers: { ...lastNumbers, [project.id]: number },
    })
    addMockNotifications([record.assigneeId], {
      kind: 'issue_assigned',
      issueId: record.id,
      projectId: project.id,
    })
    return toIssue(record, project)
  },

  async updateIssue(issueId, changes) {
    await simulateLatency()
    const data = readMockIssueData()
    const record = data.issues.find(({ id }) => id === issueId)
    if (!record) throw new Error(`Unknown issue: ${issueId}`)
    const project = findProject(record.projectId)
    if (changes.assigneeId !== undefined) assertCanBeAssigned(project, changes.assigneeId)
    const updated = { ...record, ...changes, updatedAt: new Date().toISOString() }
    writeMockIssueData({
      ...data,
      issues: data.issues.map((issue) => (issue.id === issueId ? updated : issue)),
    })
    const about = { issueId, projectId: project.id }
    if (updated.assigneeId !== record.assigneeId) {
      addMockNotifications([updated.assigneeId], { ...about, kind: 'issue_assigned' })
    }
    if (updated.status !== record.status) {
      addMockNotifications([updated.assigneeId, updated.reporterId], {
        ...about,
        kind: 'issue_status_changed',
        status: updated.status,
      })
    }
    return toIssue(updated, project)
  },

  async deleteIssue(issueId) {
    await simulateLatency()
    const data = readMockIssueData()
    writeMockIssueData({ ...data, issues: data.issues.filter(({ id }) => id !== issueId) })
  },
}
