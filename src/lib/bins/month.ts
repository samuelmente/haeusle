import { format, getDaysInMonth, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { calendarDay, type CalendarDay, type Month } from '@/lib/calendarDay'
import type { BinColor } from './drawn'
import type { NamedPickup } from './pickup'

export type MonthDay = {
  date: CalendarDay
  day: number
  label: string
  pickups: { name: string; color: BinColor }[]
}

export type BinsMonth = {
  title: string
  offset: number
  days: MonthDay[]
}

export function dayLabel(day: CalendarDay): string {
  return format(parseISO(day), 'EEEEEE.,\u00a0d.\u00a0MMM', { locale: de })
}

export function binsMonth(
  month: Month,
  pickups: readonly NamedPickup[],
  bins: readonly { id: string; name: string; color: BinColor }[],
): BinsMonth {
  const first = parseISO(`${month}-01`)
  const days = Array.from({ length: getDaysInMonth(first) }, (_, index) => {
    const date = calendarDay(`${month}-${String(index + 1).padStart(2, '0')}`)
    const ofDay = pickups.filter((pickup) => pickup.date === date)
    const shown = new Map<string, BinColor>()
    for (const bin of bins) {
      for (const pickup of ofDay) {
        if (pickup.bin === bin.id) shown.set(pickup.label ?? bin.name, bin.color)
      }
    }
    return {
      date,
      day: index + 1,
      label: dayLabel(date),
      pickups: [...shown].map(([name, color]) => ({ name, color })),
    }
  })
  return {
    title: format(first, 'MMMM yyyy', { locale: de }),
    // getDay counts from Sunday
    offset: (first.getDay() + 6) % 7,
    days,
  }
}
