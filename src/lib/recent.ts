import { addCalendarDays, type CalendarDay } from '@/lib/calendarDay'

const recentDays = 30

export function recentSince(today: CalendarDay): CalendarDay {
  return addCalendarDays(today, -recentDays)
}
