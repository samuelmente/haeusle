import { addDays, addMonths, format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'

declare const brand: unique symbol

export type CalendarDay = string & { readonly [brand]: 'CalendarDay' }

export type Month = string & { readonly [brand]: 'Month' }

export function calendarDay(value: string): CalendarDay {
  return value as CalendarDay
}

export function calendarDayOrNull(value: string | null): CalendarDay | null {
  return value === null ? null : calendarDay(value)
}

export function month(value: string): Month {
  return value as Month
}

// PocketBase stores dates in UTC. Local midnight would slip to the previous day, so days are stored at 12:00

export function toCalendarDay(date: Date): CalendarDay {
  return calendarDay(format(date, 'yyyy-MM-dd'))
}

export function toStoredDate(day: CalendarDay | null): string {
  return day === null ? '' : `${day} 12:00:00.000Z`
}

export function fromStoredDate(stored: string): CalendarDay {
  return calendarDay(stored.slice(0, 10))
}

export function fromStoredDateOrNull(stored: string): CalendarDay | null {
  return stored === '' ? null : fromStoredDate(stored)
}

export function localNoon(day: CalendarDay): string {
  return parseISO(`${day}T12:00`).toISOString()
}

export function addCalendarDays(day: CalendarDay, days: number): CalendarDay {
  // addDays keeps the wall clock time across a summer time change
  return toCalendarDay(addDays(parseISO(day), days))
}

export function addCalendarMonths(day: CalendarDay, months: number): CalendarDay {
  return toCalendarDay(addMonths(parseISO(day), months))
}

export function monthOf(day: CalendarDay): Month {
  return month(day.slice(0, 7))
}

export function yearOf(day: CalendarDay): number {
  return Number(day.slice(0, 4))
}

export function shiftMonth(value: Month, months: number): Month {
  return month(format(addMonths(parseISO(`${value}-01`), months), 'yyyy-MM'))
}

export function monthName(value: Month): string {
  return format(parseISO(`${value}-01`), 'MMMM', { locale: de })
}

export function longDay(day: CalendarDay): string {
  return format(parseISO(day), 'd.\u00a0MMMM\u00a0yyyy', { locale: de })
}

export function shortDay(day: CalendarDay, today: CalendarDay): string {
  const pattern = yearOf(day) === yearOf(today) ? 'd.\u00a0MMM' : 'd.\u00a0MMM\u00a0yyyy'
  return format(parseISO(day), pattern, { locale: de })
}
