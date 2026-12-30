import { addDays, getWeek, parseCalendarDate, toCalendarDate } from '../../lib/calendarDate.ts'
import { MAX_DUE_DATE, MIN_DUE_DATE } from '../issue/dueDate.ts'

/** Helpers for months such as "2027-01". */

export const getMonth = (calendarDate: string) => calendarDate.slice(0, 7)

/** Months outside this range cannot have due dates. */
export const MIN_MONTH = getMonth(MIN_DUE_DATE)
export const MAX_MONTH = getMonth(MAX_DUE_DATE)

export function isValidMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= MIN_MONTH && value <= MAX_MONTH
}

export function addMonths(month: string, months: number): string {
  const date = parseCalendarDate(`${month}-01`)
  date.setMonth(date.getMonth() + months)
  return getMonth(toCalendarDate(date))
}

/** Every week with a day in the month, Monday to Sunday. The outer ones can include other months. */
export function getMonthWeeks(month: string): string[][] {
  const weeks: string[][] = []
  let week = getWeek(`${month}-01`)
  while (getMonth(week[0]) <= month) {
    weeks.push(week)
    week = getWeek(addDays(week[0], 7))
  }
  return weeks
}
