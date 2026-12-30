import type { ProjectColor } from '../../../lib/projectColors.ts'

/** Which projects Project Progress covers. */
export type DashboardScope = 'all' | 'mine'

/** In the order the breakdown lists them. */
export const PROJECT_STATUSES = ['in_progress', 'completed', 'on_hold', 'planning'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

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

export type MilestoneKind = 'planning' | 'meeting' | 'release'

export interface Milestone {
  id: string
  kind: MilestoneKind
  title: string
  /** 24-hour times on the milestone's date, such as 09:30. */
  startTime: string
  endTime: string
  location: string
}

/** The next day that has milestones. */
export interface UpcomingDay {
  /** Calendar date, such as 2026-12-30. */
  date: string
  milestones: Milestone[]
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
  /** On or after the selected date. */
  upcoming: UpcomingDay | null
}

export interface DashboardRequest {
  workspaceId: string
  /** The backend should take this from the session instead. */
  userId: string
  /** Calendar date, such as 2026-12-30. */
  selectedDate: string
  scope: DashboardScope
}
