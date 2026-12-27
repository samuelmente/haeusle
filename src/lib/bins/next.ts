import type { CalendarDay } from '@/lib/calendarDay'
import { dayLabel } from './month'
import type { NamedPickup, Pickup } from './pickup'
import { nextTakeAway, type TakeAwayBin } from './takeAway'

export function nextPickupDay(
  pickups: readonly Pickup[],
  from: CalendarDay,
): CalendarDay | undefined {
  return pickups
    .map((pickup) => pickup.date)
    .filter((date) => date >= from)
    .toSorted()[0]
}

export function nextNote(
  bin: TakeAwayBin & { id: string },
  pickups: readonly NamedPickup[],
  today: CalendarDay,
): string {
  if (bin.interval_days !== null) {
    const every =
      bin.interval_days === 1 ? 'Jeden Tag wegbringen' : `Alle ${bin.interval_days} Tage wegbringen`
    const again = nextTakeAway(bin)
    if (again === null) return every
    return `${every} · wieder ${again <= today ? 'heute' : `am\u00a0${dayLabel(again)}`}`
  }
  const next = nextPickupDay(
    pickups.filter((pickup) => pickup.bin === bin.id && pickup.label === null),
    today,
  )
  return next === undefined ? 'Kein Termin' : `Nächste Abholung · ${dayLabel(next)}`
}
