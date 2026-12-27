import { addCalendarDays, shortDay, yearOf, type CalendarDay } from '../calendarDay.ts'
import { byDay, nullsLast } from '../compare.ts'
import type { Pickup } from './pickup.ts'

export function lastPickupDate(pickups: readonly Pick<Pickup, 'date'>[]): CalendarDay | null {
  return pickups.reduce<CalendarDay | null>(
    (last, { date }) => (last === null || date > last ? date : last),
    null,
  )
}

export type CoveredBin = { id: string; interval_days: number | null }

export type CalendarGap<Bin extends CoveredBin> = { bin: Bin; last: CalendarDay | null }

// Bins without pickups first, then by their last day
export function pickupBinEnds<Bin extends CoveredBin>(
  bins: readonly Bin[],
  pickups: readonly Pick<Pickup, 'bin' | 'date'>[],
): CalendarGap<Bin>[] {
  return bins
    .filter((bin) => bin.interval_days === null)
    .map((bin) => ({
      bin,
      last: lastPickupDate(pickups.filter((pickup) => pickup.bin === bin.id)),
    }))
    .toSorted((a, b) => nullsLast(b.last, a.last, (later, earlier) => byDay(earlier, later)))
}

export function calendarGaps<Bin extends CoveredBin>(
  bins: readonly Bin[],
  pickups: readonly Pick<Pickup, 'bin' | 'date'>[],
  today: CalendarDay,
): CalendarGap<Bin>[] {
  return bins.flatMap((bin) => {
    if (bin.interval_days !== null) return []
    const own = pickups.filter((pickup) => pickup.bin === bin.id)
    return needsNewCalendar(own, today) ? [{ bin, last: lastPickupDate(own) }] : []
  })
}

type Gap = { name: string; last: CalendarDay | null }

export function gapNotices(gaps: readonly Gap[], today: CalendarDay): string[] {
  const names = (group: readonly Gap[]) => group.map((gap) => gap.name).join(', ')
  const missing = gaps.filter((gap) => gap.last === null)
  const over = gaps.filter((gap) => gap.last !== null && gap.last < today)
  const ends = new Map<CalendarDay, Gap[]>()
  for (const gap of gaps.toSorted((a, b) => byDay(a.last ?? today, b.last ?? today))) {
    if (gap.last !== null && gap.last >= today) {
      ends.set(gap.last, [...(ends.get(gap.last) ?? []), gap])
    }
  }
  return [
    ...(missing.length > 0 ? [`Keine Abfuhrtermine für ${names(missing)}`] : []),
    ...(over.length > 0 ? [`Müllkalender für ${names(over)} ist abgelaufen`] : []),
    ...[...ends].map(
      ([last, group]) =>
        `Müllkalender für ${names(group)} läuft am\u00a0${shortDay(last, today)} aus`,
    ),
  ]
}

export function needsNewCalendar(
  pickups: readonly Pick<Pickup, 'date'>[],
  today: CalendarDay,
): boolean {
  const last = lastPickupDate(pickups)
  return last === null || addCalendarDays(today, 30) > last
}

export function importYear(
  bins: readonly CoveredBin[],
  pickups: readonly Pick<Pickup, 'bin' | 'date'>[],
  today: CalendarDay,
): number {
  const [first] = pickupBinEnds(bins, pickups)
  return first === undefined || first.last === null
    ? yearOf(today)
    : Math.max(yearOf(first.last) + 1, yearOf(today))
}
