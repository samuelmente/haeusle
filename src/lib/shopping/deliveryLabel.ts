import { shortDay, type CalendarDay } from '@/lib/calendarDay'
import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'

export type DeliveryLabel = {
  label: string
  soon: boolean
}

export function deliveryLabel(
  deliveryDate: CalendarDay | null,
  today: CalendarDay,
): DeliveryLabel | null {
  if (deliveryDate === null) return null

  const delivery = parseISO(deliveryDate)
  const days = differenceInCalendarDays(delivery, parseISO(today))

  if (days === -1) return { label: 'Gestern', soon: false }
  if (days === 0) return { label: 'Heute', soon: true }
  if (days === 1) return { label: 'Morgen', soon: true }

  const weekday = format(delivery, 'EEE', { locale: de })
  return { label: `${weekday}, ${shortDay(deliveryDate, today)}`, soon: false }
}
