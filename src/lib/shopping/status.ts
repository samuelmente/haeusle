import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import type { ShoppingStatus } from './order'

export type StatusChanges = {
  status: ShoppingStatus
  ordered_at?: CalendarDay | null
  ordered_by?: string | null
  arrived_at?: string
  arrived_by?: string | null
}

export function statusChanges(
  item: { status: ShoppingStatus },
  next: ShoppingStatus,
  now: Date,
  me: string | null,
): StatusChanges {
  if (next === item.status) return { status: next }
  if (next === 'ordered') return { status: next, ordered_at: toCalendarDay(now), ordered_by: me }
  if (next === 'arrived') return { status: next, arrived_at: now.toISOString(), arrived_by: me }
  return { status: next, ordered_at: null, ordered_by: null }
}
