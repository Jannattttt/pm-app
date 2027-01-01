import type { ProjectColor } from '../../../lib/projectColors.ts'
import type { Issue } from '../../issue/types.ts'
import type { ProjectStatus } from '../../project/projectStatuses.ts'

/** Which projects Project Progress covers. */
export type DashboardScope = 'all' | 'mine'

export interface KpiTrend {
  direction: 'up' | 'neutral'
  label: string
}

export type KpiId = 'projects' | 'issuesCompleted' | 'activeSprintIssues' | 'teamMembers'

export interface Kpi {
  id: KpiId
  value: number
  trend: KpiTrend
}

export interface ProjectStatusCount {
  status: ProjectStatus
  count: number
}

export interface DailyActivity {
  /** Calendar date, such as 2026-12-30. */
  date: string
  count: number
}

export interface RecentProject {
  id: string
  key: string
  name: string
  description: string
  color: ProjectColor
  status: ProjectStatus
  completedIssues: number
  /** Leaves out canceled issues. */
  totalIssues: number
  members: { userId: string; fullName: string }[]
}

export type ActivityKind = 'issue_created' | 'issue_updated' | 'issue_completed'

export interface ActivityItem {
  id: string
  kind: ActivityKind
  issueKey: string
  issueTitle: string
  /** ISO 8601 timestamp. */
  occurredAt: string
}

export type UpcomingIssue = Pick<Issue, 'id' | 'key' | 'title' | 'project'>

/** A day on which open issues are due. */
export interface UpcomingDay {
  /** Calendar date, such as 2026-12-30. */
  date: string
  /** Most important first. */
  issues: UpcomingIssue[]
}

export interface DashboardData {
  kpis: Kpi[]
  projectStatuses: ProjectStatusCount[]
  /** Monday to Sunday of the selected date's week. */
  weeklyActivity: DailyActivity[]
  /** Latest issue activity first. */
  recentProjects: RecentProject[]
  /** Latest first, up to the selected date. */
  recentActivity: ActivityItem[]
  /** The next issues due in the two weeks from the selected date, earliest day first. */
  upcoming: UpcomingDay[]
}

export interface DashboardRequest {
  workspaceId: string
  /** The backend should take this from the session instead. */
  userId: string
  /** Calendar date, such as 2026-12-30. */
  selectedDate: string
  scope: DashboardScope
}
