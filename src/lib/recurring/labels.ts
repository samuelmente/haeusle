import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { longDay, monthName, type CalendarDay } from '@/lib/calendarDay'
import type { BarMonth } from '@/lib/recurring/monthBar'

const listOf = new Intl.ListFormat('de', { type: 'conjunction' })

export function intervalLabel(months: number): string {
  if (months === 1) return 'jeden Monat'
  if (months === 12) return 'jedes Jahr'
  if (months % 12 === 0) return `alle ${months / 12} Jahre`
  return `alle ${months} Monate`
}

export function leadLabel(days: number): string {
  if (days === 0) return 'am selben Tag'
  return `${days} ${days === 1 ? 'Tag' : 'Tage'} vorher`
}

export function monthBarLabel(bar: readonly BarMonth[]): string {
  const names = bar.filter((month) => month.planned).map((month) => monthName(month.month))
  if (names.length === 0) return 'Kein Termin in den nächsten 12 Monaten'
  return `${names.length === 1 ? 'Termin' : 'Termine'} im ${listOf.format(names)}`
}

export function rescheduleQuestion(
  title: string,
  dueDate: CalendarDay,
  today: CalendarDay,
): { message: string; detail: string } {
  const day =
    dueDate.slice(0, 4) === today.slice(0, 4)
      ? format(parseISO(dueDate), 'd.\u00a0MMMM', { locale: de })
      : longDay(dueDate)
  return {
    message: `„${title}“ war am\u00a0${day} fällig.`,
    detail: 'Verschoben zählt der Plan ab heute neu.',
  }
}
