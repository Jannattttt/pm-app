import { isActiveInvitation, readMockAccessData } from '../../access/services/mockAccessData.ts'
import { ISSUE_PRIORITIES, isOpenStatus } from '../../issue/issueOptions.ts'
import { issueService } from '../../issue/services/issueService.ts'
import type { Issue } from '../../issue/types.ts'
import { readMockProjects, type ProjectRecord } from '../../project/services/mockProjectData.ts'
import type { ProjectStatus } from '../../project/projectStatuses.ts'
import { addDays, getWeek, toCalendarDate } from '../../../lib/calendarDate.ts'
import type {
  ActivityItem,
  DashboardData,
  DashboardRequest,
  Kpi,
  KpiTrend,
  RecentProject,
  UpcomingDay,
} from '../types/dashboard.types.ts'
import { getMockCommitCount } from './mockDashboardData.ts'

/** The contract the UI depends on. A backend-based implementation can replace the mock below. */
export interface DashboardService {
  getDashboard(request: DashboardRequest): Promise<DashboardData>
}

const VISIBLE_PROJECTS = 4
const VISIBLE_ACTIVITY = 5
const VISIBLE_UPCOMING = 4
const UPCOMING_DAYS = 14
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

/** In the order the breakdown lists them. */
const BREAKDOWN_STATUSES: ProjectStatus[] = ['in_progress', 'completed', 'on_hold', 'planning']

function toRecentProject(project: ProjectRecord, issues: Issue[]): RecentProject {
  const { members } = readMockAccessData()
  return {
    id: project.id,
    key: project.key,
    name: project.name,
    description: project.description,
    color: project.color,
    status: project.status,
    completedIssues: issues.filter(({ status }) => status === 'done').length,
    totalIssues: issues.filter(({ status }) => status !== 'canceled').length,
    members: project.members.map(({ userId }) => ({
      userId,
      fullName: members.find((member) => member.userId === userId)?.fullName ?? 'Unknown person',
    })),
  }
}

/** Latest first. The mock only knows when an issue was created and last changed. */
function getActivity(issues: Issue[]): ActivityItem[] {
  return issues
    .flatMap(({ id, key, title, status, createdAt, updatedAt }) => {
      const created: ActivityItem = {
        id: `${id}-created`,
        kind: 'issue_created',
        issueKey: key,
        issueTitle: title,
        occurredAt: createdAt,
      }
      if (updatedAt === createdAt) return [created]
      const changed: ActivityItem = {
        ...created,
        id: `${id}-updated`,
        kind: status === 'done' ? 'issue_completed' : 'issue_updated',
        occurredAt: updatedAt,
      }
      return [created, changed]
    })
    .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt))
}

function toRecentTrend(count: number): KpiTrend {
  return { direction: count > 0 ? 'up' : 'neutral', label: `${count} in 7 days` }
}

function getKpis(workspaceId: string, projects: RecentProject[], issues: Issue[]): Kpi[] {
  const { members, invitations } = readMockAccessData()
  const isRecent = (timestamp: string) => Date.now() - new Date(timestamp).getTime() < WEEK_MS
  const completed = issues.filter(({ status }) => status === 'done')
  const active = issues.filter(({ status }) =>
    ['todo', 'in_progress', 'in_review'].includes(status),
  )
  const pendingInvitations = invitations.filter(
    (invitation) => invitation.workspaceId === workspaceId && isActiveInvitation(invitation),
  ).length

  return [
    {
      id: 'projects',
      value: projects.length,
      trend: {
        direction: 'neutral',
        label: `${projects.filter(({ status }) => status === 'in_progress').length} in progress`,
      },
    },
    {
      id: 'issuesCompleted',
      value: completed.length,
      trend: toRecentTrend(completed.filter((i) => isRecent(i.updatedAt)).length),
    },
    {
      id: 'activeSprintIssues',
      value: active.length,
      trend: toRecentTrend(active.filter((i) => isRecent(i.createdAt)).length),
    },
    {
      id: 'teamMembers',
      value: members.filter((member) => member.workspaceId === workspaceId).length,
      trend: { direction: 'neutral', label: `${pendingInvitations} invited` },
    },
  ]
}

function getUpcoming(issues: Issue[], selectedDate: string): UpcomingDay[] {
  const endDate = addDays(selectedDate, UPCOMING_DAYS)
  const upcoming = issues
    .flatMap(({ id, key, title, project, status, priority, dueDate }) =>
      dueDate !== null && dueDate >= selectedDate && dueDate < endDate && isOpenStatus(status)
        ? [{ dueDate, priority, issue: { id, key, title, project } }]
        : [],
    )
    .sort(
      (a, b) =>
        a.dueDate.localeCompare(b.dueDate) ||
        ISSUE_PRIORITIES.indexOf(a.priority) - ISSUE_PRIORITIES.indexOf(b.priority),
    )
    .slice(0, VISIBLE_UPCOMING)

  return [...new Set(upcoming.map(({ dueDate }) => dueDate))].map((date) => ({
    date,
    issues: upcoming.filter(({ dueDate }) => dueDate === date).map(({ issue }) => issue),
  }))
}

/** Uses the app's other mock data, so the dashboard agrees with the rest of the app. */
export const dashboardService: DashboardService = {
  async getDashboard({ workspaceId, userId, selectedDate, scope }) {
    const issues = await issueService.getIssues(workspaceId)
    const records = readMockProjects().filter((project) => project.workspaceId === workspaceId)
    const activity = getActivity(issues)
    const activityDate = ({ occurredAt }: ActivityItem) => toCalendarDate(new Date(occurredAt))
    const today = toCalendarDate(new Date())

    const projects = records.map((record) =>
      toRecentProject(
        record,
        issues.filter(({ project }) => project.id === record.id),
      ),
    )
    const lastActivityOf = ({ id }: RecentProject) =>
      issues
        .filter(({ project }) => project.id === id)
        .reduce((latest, { updatedAt }) => (updatedAt > latest ? updatedAt : latest), '')
    const projectsInScope =
      scope === 'mine'
        ? projects.filter(({ members }) => members.some((member) => member.userId === userId))
        : projects

    return {
      kpis: getKpis(workspaceId, projects, issues),
      projectStatuses: BREAKDOWN_STATUSES.map((status) => ({
        status,
        count: projectsInScope.filter((project) => project.status === status).length,
      })),
      weeklyActivity: getWeek(selectedDate).map((date) => ({
        date,
        count:
          date > today
            ? 0
            : getMockCommitCount(workspaceId, date) +
              activity.filter((item) => activityDate(item) === date).length,
      })),
      recentProjects: [...projects]
        .sort((a, b) => lastActivityOf(b).localeCompare(lastActivityOf(a)))
        .slice(0, VISIBLE_PROJECTS),
      recentActivity: activity
        .filter((item) => activityDate(item) <= selectedDate)
        .slice(0, VISIBLE_ACTIVITY),
      upcoming: getUpcoming(issues, selectedDate),
    }
  },
}
