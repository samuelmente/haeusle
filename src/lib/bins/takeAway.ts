import { differenceInCalendarDays, parseISO } from 'date-fns'
import { addCalendarDays, toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import type { Pickup } from './pickup'

export type TakeAwayBin = {
  interval_days: number | null
  last_taken_at: string | null
}

export type TakeAwayTask<T> = {
  bin: T
  done: boolean
}

export function takeAwayTasks<T extends TakeAwayBin>(
  bins: readonly T[],
  today: CalendarDay,
): TakeAwayTask<T>[] {
  return bins.flatMap((bin) => {
    if (bin.interval_days === null) return []
    if (bin.last_taken_at === null) return { bin, done: false }
    const taken = toCalendarDay(parseISO(bin.last_taken_at))
    if (taken === today) return { bin, done: true }
    const days = differenceInCalendarDays(parseISO(today), parseISO(taken))
    return days >= bin.interval_days ? { bin, done: false } : []
  })
}

export function nextTakeAway(bin: TakeAwayBin): CalendarDay | null {
  if (bin.interval_days === null || bin.last_taken_at === null) return null
  return addCalendarDays(toCalendarDay(parseISO(bin.last_taken_at)), bin.interval_days)
}

export function takeAwayChanges(
  bin: { last_taken_at: string | null; previous_taken_at: string | null },
  done: boolean,
  now: Date,
) {
  return done
    ? { last_taken_at: now.toISOString(), previous_taken_at: bin.last_taken_at }
    : { last_taken_at: bin.previous_taken_at }
}

// A bin that was put out before the switch still has to come back
export function missedPickups<P extends Pickup & { cancelled: boolean }>(
  pickups: readonly P[],
  binId: string,
  today: CalendarDay,
): P[] {
  return pickups.filter(
    (pickup) =>
      pickup.bin === binId &&
      !pickup.cancelled &&
      pickup.date < today &&
      pickup.put_out_at === null &&
      pickup.put_back_at === null,
  )
}
