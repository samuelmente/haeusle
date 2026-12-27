import { binsOf, type ShownBin } from '../bins/binsOf.ts'
import type { NamedPickup } from '../bins/pickup.ts'
import { addCalendarDays, type CalendarDay } from '../calendarDay.ts'

export const BINS_EVENING_HOUR = 18

export type BinsMessage = { kind: 'bins_out' | 'bins_back'; body: string }

function message(
  kind: BinsMessage['kind'],
  start: string,
  pickups: readonly NamedPickup[],
  bins: readonly ShownBin[],
): BinsMessage[] {
  if (pickups.length === 0) return []
  return [{ kind, body: `${start}: ${binsOf(pickups, bins).title}` }]
}

export function binsMessages(
  pickups: readonly NamedPickup[],
  bins: readonly ShownBin[],
  today: CalendarDay,
): BinsMessage[] {
  const tomorrow = addCalendarDays(today, 1)
  const out = pickups.filter((pickup) => pickup.date === tomorrow && pickup.put_out_at === null)
  const back = pickups.filter((pickup) => pickup.date === today && pickup.put_back_at === null)
  return [
    ...message('bins_back', 'Noch zurückstellen', back, bins),
    ...message('bins_out', 'Morgen früh raus', out, bins),
  ]
}
