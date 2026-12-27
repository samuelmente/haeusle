import { parseISO } from 'date-fns'
import { addCalendarDays, toCalendarDay } from '@/lib/calendarDay'
import { byDay } from '@/lib/compare'
import type { Pickup } from './pickup'

export type PickupTask<T> = {
  kind: 'put_out' | 'put_back'
  pickup: T
}

export function pickupTasks<T extends Pickup>(pickups: readonly T[], now: Date): PickupTask<T>[] {
  const today = toCalendarDay(now)
  const tomorrow = addCalendarDays(today, 1)
  const afternoon = now.getHours() >= 12

  const pickupsOutside = pickups
    .filter(
      (pickup) =>
        (pickup.date < today || (pickup.date === today && afternoon)) &&
        (pickup.put_back_at === null || toCalendarDay(parseISO(pickup.put_back_at)) === today),
    )
    .toSorted(byDate)
    .map((pickup) => toTask(pickup, 'put_back'))

  const pickupsDueSoon = pickups
    .filter((pickup) => pickup.date === tomorrow || (pickup.date === today && !afternoon))
    .toSorted(byDate)
    .map((pickup) => toTask(pickup, 'put_out'))

  return [...pickupsOutside, ...pickupsDueSoon]
}

function byDate(a: Pickup, b: Pickup) {
  return byDay(a.date, b.date)
}

function toTask<T extends Pickup>(pickup: T, kind: PickupTask<T>['kind']): PickupTask<T> {
  return { kind, pickup }
}
