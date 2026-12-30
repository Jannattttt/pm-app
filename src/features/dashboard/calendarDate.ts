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
