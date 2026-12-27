import type { CalendarDay } from '../calendarDay.ts'

export type Pickup = {
  bin: string
  date: CalendarDay
  put_out_at: string | null
  put_back_at: string | null
}

export type NamedPickup = Pickup & { label: string | null }
