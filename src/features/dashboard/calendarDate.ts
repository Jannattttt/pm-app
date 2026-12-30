/** Helpers for calendar dates such as "2026-12-30", in the person's own time zone. */

export function toCalendarDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function parseCalendarDate(calendarDate: string): Date {
  const [year, month, day] = calendarDate.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(calendarDate: string, days: number): string {
  const date = parseCalendarDate(calendarDate)
  date.setDate(date.getDate() + days)
  return toCalendarDate(date)
}

/** Monday to Sunday of the week that contains the date. */
export function getWeek(calendarDate: string): string[] {
  const daysSinceMonday = (parseCalendarDate(calendarDate).getDay() + 6) % 7
  return Array.from({ length: 7 }, (_, index) => addDays(calendarDate, index - daysSinceMonday))
}

/** Such as "2h ago" or "3d ago". */
export function formatTimeAgo(timestamp: string, now = Date.now()): string {
  const minutes = Math.floor((now - new Date(timestamp).getTime()) / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return days < 7 ? `${days}d ago` : `${Math.floor(days / 7)}w ago`
}
