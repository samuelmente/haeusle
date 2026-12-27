import { differenceInCalendarDays, format } from 'date-fns'
import { shortDay, toCalendarDay } from './calendarDay.ts'

function dayLabel(moment: Date, now: Date): string {
  const days = differenceInCalendarDays(now, moment)
  if (days === 0) return 'heute'
  if (days === 1) return 'gestern'
  return `am ${shortDay(toCalendarDay(moment), toCalendarDay(now))}`
}

export function momentLabel(moment: Date, now: Date): string {
  return `${dayLabel(moment, now)} um ${format(moment, 'H:mm')}`
}
