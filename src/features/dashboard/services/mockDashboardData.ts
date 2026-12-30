import { parseCalendarDate } from '../../../lib/calendarDate.ts'
import type { Milestone } from '../types/dashboard.types.ts'

/**
 * Sample data for what the app does not record yet: code activity and milestones. Only the
 * Platform Team has any, so the Mobile Team shows the empty states. Delete this file when the API
 * replaces the mock service.
 */
const SAMPLE_WORKSPACE_ID = 'ws-platform'

/** Indexed by day of the week, starting on Sunday. */
const COMMITS_BY_WEEKDAY = [2, 8, 12, 15, 11, 9, 3]

export function getMockCommitCount(workspaceId: string, calendarDate: string): number {
  if (workspaceId !== SAMPLE_WORKSPACE_ID) return 0
  const date = parseCalendarDate(calendarDate)
  // Varies between weeks, but is always the same for the same date.
  return COMMITS_BY_WEEKDAY[date.getDay()] + (date.getDate() % 4)
}

const MILESTONES: Milestone[] = [
  {
    id: 'sprint-planning',
    kind: 'planning',
    title: 'Sprint 14 Planning',
    startTime: '09:30',
    endTime: '10:30',
    location: 'Video call',
  },
  {
    id: 'architecture-sync',
    kind: 'meeting',
    title: 'Architecture Sync',
    startTime: '13:00',
    endTime: '13:45',
    location: 'Video call',
  },
  {
    id: 'api-release-freeze',
    kind: 'release',
    title: 'API v2 Release Freeze',
    startTime: '16:00',
    endTime: '17:00',
    location: 'release/api-v2',
  },
]

/** Every working day has the same milestones. */
export function getMockMilestones(workspaceId: string, calendarDate: string): Milestone[] {
  const weekday = parseCalendarDate(calendarDate).getDay()
  const isWeekend = weekday === 0 || weekday === 6
  return workspaceId === SAMPLE_WORKSPACE_ID && !isWeekend ? MILESTONES : []
}
