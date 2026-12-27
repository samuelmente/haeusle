import { useSyncExternalStore } from 'react'
import { startOfTomorrow } from 'date-fns'
import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import { subscribeToTurns } from './clock'

function readToday(): CalendarDay {
  return toCalendarDay(new Date())
}

const subscribe = subscribeToTurns(startOfTomorrow)

export function useToday(): CalendarDay {
  return useSyncExternalStore(subscribe, readToday)
}
