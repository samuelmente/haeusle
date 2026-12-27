import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { addCalendarDays, shortDay, toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import { binsOf, type ShownBin } from './binsOf'
import { calendarGaps, gapNotices, type CoveredBin } from './calendar'
import { drawnBin, type DrawnBin } from './drawn'
import { nextPickupDay } from './next'
import type { NamedPickup, Pickup } from './pickup'
import { takeAwayTasks, type TakeAwayBin, type TakeAwayTask } from './takeAway'
import { pickupTasks, type PickupTask } from './tasks'

type CardPickup = NamedPickup & { id: string }

type Kind = PickupTask<CardPickup>['kind']

export type BinsCardRow = {
  kind: Kind | 'take_away'
  ids: string[]
  bins: DrawnBin[]
  title: string
  note: string
  done: boolean
}

export type BinsCardNext = {
  bins: DrawnBin[]
  title: string
  note: string
}

function noteOf(kind: Kind, done: boolean, date: CalendarDay, today: CalendarDay): string {
  if (done) return kind === 'put_out' ? 'Steht draußen' : 'Steht wieder am Haus'
  if (kind === 'put_out') return date === today ? 'Heute früh raus' : 'Morgen früh raus'
  if (date === today) return 'Zurückstellen · heute geleert'
  const day = parseISO(date)
  const since =
    differenceInCalendarDays(parseISO(today), day) < 7
      ? format(day, 'EEEE', { locale: de })
      : shortDay(date, today)
  return `Zurückstellen · seit\u00a0${since} draußen`
}

export function binsCardRows(
  tasks: readonly PickupTask<CardPickup>[],
  bins: readonly ShownBin[],
  today: CalendarDay,
): BinsCardRow[] {
  const groups = new Map<string, PickupTask<CardPickup>[]>()
  for (const task of tasks) {
    const key = `${task.kind} ${task.pickup.date}`
    groups.set(key, [...(groups.get(key) ?? []), task])
  }
  return [...groups.values()].flatMap((group) => {
    const first = group[0]
    if (first === undefined) return []
    const { kind } = first
    const pickups = group.map((task) => task.pickup)
    const done = pickups.every(
      (pickup) => (kind === 'put_out' ? pickup.put_out_at : pickup.put_back_at) !== null,
    )
    return {
      kind,
      ids: pickups.map((pickup) => pickup.id),
      ...binsOf(pickups, bins),
      note: noteOf(kind, done, first.pickup.date, today),
      done,
    }
  })
}

export function takeAwayRows(
  tasks: readonly TakeAwayTask<ShownBin & TakeAwayBin>[],
  today: CalendarDay,
): BinsCardRow[] {
  return tasks.map(({ bin, done }) => {
    const last =
      bin.last_taken_at === null
        ? null
        : shortDay(toCalendarDay(parseISO(bin.last_taken_at)), today)
    return {
      kind: 'take_away',
      ids: [bin.id],
      bins: [drawnBin(bin)],
      title: bin.name,
      note: done
        ? 'Weggebracht'
        : last === null
          ? 'Wegbringen'
          : `Wegbringen · zuletzt am\u00a0${last}`,
      done,
    }
  })
}

export function binsCardNext(
  pickups: readonly NamedPickup[],
  bins: readonly ShownBin[],
  today: CalendarDay,
): BinsCardNext | null {
  const day = nextPickupDay(pickups, addCalendarDays(today, 2))
  if (day === undefined) return null
  const sameDay = pickups.filter((pickup) => pickup.date === day)
  return {
    ...binsOf(sameDay, bins),
    note: `Nächste Abholung · ${format(parseISO(day), 'EEEE,\u00a0d.\u00a0MMMM', { locale: de })}`,
  }
}

export function binsCard(
  pickups: readonly CardPickup[],
  bins: readonly (ShownBin & TakeAwayBin)[],
  now: Date,
): { rows: BinsCardRow[]; next: BinsCardNext | null; companionPeeks: boolean } {
  const today = toCalendarDay(now)
  const rows = [
    ...binsCardRows(pickupTasks(pickups, now), bins, today),
    ...takeAwayRows(takeAwayTasks(bins, today), today),
  ]
  return {
    rows,
    next: binsCardNext(pickups, bins, today),
    companionPeeks: companionPeeks(rows, now),
  }
}

export function companionPeeks(
  rows: readonly Pick<BinsCardRow, 'kind' | 'done'>[],
  now: Date,
): boolean {
  return now.getHours() >= 12 && rows.some((row) => row.kind === 'put_out' && !row.done)
}

export function calendarNotice(
  bins: readonly (CoveredBin & { name: string })[],
  pickups: readonly Pickup[],
  today: CalendarDay,
): string | null {
  const gaps = calendarGaps(bins, pickups, today).map(({ bin, last }) => ({
    name: bin.name,
    last,
  }))
  return gaps.length === 0 ? null : gapNotices(gaps, today).join(', ')
}

export function countOpenRows(rows: readonly { done: boolean }[]): number {
  return rows.filter((row) => !row.done).length
}
