import type { CalendarDay } from '@/lib/calendarDay'
import type { Pickup } from './pickup'

export function upcomingPickups<P extends Pickup>(
  pickups: readonly P[],
  bin: string,
  today: CalendarDay,
): P[] {
  return pickups
    .filter((pickup) => pickup.bin === bin && pickup.date >= today)
    .toSorted((a, b) => a.date.localeCompare(b.date))
}
