import { parseCalendarDate } from '../../../lib/calendarDate.ts'

/**
 * Sample data for what the app does not record yet: code activity. Only the Platform Team has any.
 * Delete this file when the API replaces the mock service.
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
