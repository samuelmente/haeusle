import { fromStoredDate, toStoredDate } from '@/lib/calendarDay'
import {
  numberOrNull,
  orEmpty,
  orNull,
  orZero,
  pointInTime,
  recordWriter,
  same,
} from '@/lib/recordFields'
import type { Bin, BinPickup } from './bins'
import type { BinPickupsResponse, BinsResponse, Update } from './pocketbase-types'

export function binFromRecord(record: BinsResponse): Bin {
  return {
    id: record.id,
    name: record.name,
    color: record.color,
    size_l: numberOrNull(record.size_l),
    match_text: record.match_text,
    interval_days: numberOrNull(record.interval_days),
    last_taken_at: pointInTime(record.last_taken_at),
    previous_taken_at: pointInTime(record.previous_taken_at),
    recurring_cost: orNull(record.recurring_cost),
  }
}

export const binToRecord = recordWriter<Partial<Omit<Bin, 'id'>>, Update<'bins'>>({
  name: same,
  color: same,
  size_l: orZero,
  match_text: same,
  interval_days: orZero,
  last_taken_at: orEmpty,
  previous_taken_at: orEmpty,
  recurring_cost: orEmpty,
})

export function pickupFromRecord(record: BinPickupsResponse): BinPickup {
  return {
    id: record.id,
    bin: record.bin,
    date: fromStoredDate(record.date),
    label: orNull(record.label),
    put_out_at: pointInTime(record.put_out_at),
    put_back_at: pointInTime(record.put_back_at),
    ics_uid: record.ics_uid,
    cancelled: record.cancelled,
    put_out_by: orNull(record.put_out_by),
    put_back_by: orNull(record.put_back_by),
  }
}

export const pickupToRecord = recordWriter<Partial<Omit<BinPickup, 'id'>>, Update<'bin_pickups'>>({
  bin: same,
  date: toStoredDate,
  ics_uid: same,
  label: orEmpty,
  put_out_at: orEmpty,
  put_back_at: orEmpty,
  cancelled: same,
  put_out_by: orEmpty,
  put_back_by: orEmpty,
})
