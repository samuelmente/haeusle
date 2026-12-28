import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { longDay, type CalendarDay } from '@/lib/calendarDay'
import { counted } from '@/lib/counted'
import { lastPickupDate, pickupBinEnds, type CoveredBin } from './calendar'
import type { NewPickup } from './ics'
import type { Pickup } from './pickup'

const dayWithoutYear = (day: CalendarDay) => format(parseISO(day), 'd.\u00a0MMM', { locale: de })

export function pickupSpan(dates: readonly CalendarDay[]): string {
  const sorted = dates.toSorted()
  const first = sorted[0]
  const last = sorted.at(-1)
  const count = counted(sorted.length, 'Termin', 'Termine')
  if (count === null || first === undefined || last === undefined) return 'Keine Termine'
  const span =
    first === last
      ? dayWithoutYear(first)
      : `${dayWithoutYear(first)} bis\u00a0${dayWithoutYear(last)}`
  return `${count} · ${span}`
}

export type ImportBinRow<Bin> = {
  bin: Bin
  name: string
  detail: string
}

export function importBinRows<Bin extends { id: string; name: string }>(
  pickups: readonly NewPickup[],
  bins: readonly Bin[],
  newBinIds: ReadonlySet<string> = new Set(),
): ImportBinRow<Bin>[] {
  return bins.flatMap((bin) => {
    const dates = new Map<string, CalendarDay[]>()
    for (const pickup of pickups) {
      if (pickup.bin !== bin.id) continue
      const name = pickup.label ?? bin.name
      dates.set(name, [...(dates.get(name) ?? []), pickup.date])
    }
    return [...dates]
      .toSorted(([a], [b]) => Number(b === bin.name) - Number(a === bin.name))
      .map(([name, days]) => ({
        bin,
        name,
        detail:
          newBinIds.has(bin.id) && name === bin.name
            ? `Neue Tonne · ${pickupSpan(days)}`
            : pickupSpan(days),
      }))
  })
}

export function lastPickupDay(pickups: readonly Pickup[]): string | null {
  const last = lastPickupDate(pickups)
  return last === null ? null : longDay(last)
}

export function calendarCoverage(
  bins: readonly (CoveredBin & { name: string })[],
  pickups: readonly Pick<Pickup, 'bin' | 'date'>[],
): string {
  const ends = new Map<CalendarDay | null, string[]>()
  for (const { bin, last } of pickupBinEnds(bins, pickups)) {
    ends.set(last, [...(ends.get(last) ?? []), bin.name])
  }
  const groups = [...ends]
  const [first] = groups
  if (first === undefined || (groups.length === 1 && first[0] === null)) {
    return 'Noch keine Abfuhrtermine'
  }
  if (groups.length === 1 && first[0] !== null) return `Termine bis ${longDay(first[0])}`
  return groups
    .map(([last, names]) =>
      last === null
        ? `${names.join(', ')} ohne Termine`
        : `${names.join(', ')} bis ${longDay(last)}`,
    )
    .join(' · ')
}
