import { fromStoredDateOrNull, toStoredDate } from '@/lib/calendarDay'
import {
  centsOrNull,
  orEmpty,
  orNull,
  orZero,
  pointInTime,
  recordWriter,
  same,
} from '@/lib/recordFields'
import type {
  ShoppingItemsCarrierOptions,
  ShoppingItemsIconOptions,
  ShoppingItemsResponse,
  ShoppingItemsToneOptions,
  Update,
} from './pocketbase-types'
import type { ShoppingItem } from './shopping'
import type { shoppingFields } from './shoppingFields'

type FetchedItem = Pick<ShoppingItemsResponse, (typeof shoppingFields)[number]>

export function shoppingItemFromRecord(record: FetchedItem): ShoppingItem {
  return {
    id: record.id,
    title: record.title,
    room: orNull(record.room),
    link: orNull(record.link),
    shop: orNull(record.shop),
    price: centsOrNull(record.price),
    quantity: record.quantity,
    status: record.status,
    assignee: orNull(record.assignee),
    ordered_at: fromStoredDateOrNull(record.ordered_at),
    ordered_by: orNull(record.ordered_by),
    delivery_date: fromStoredDateOrNull(record.delivery_date),
    arrived_at: pointInTime(record.arrived_at),
    arrived_by: orNull(record.arrived_by),
    carrier: orNull(record.carrier),
    tracking_number: orNull(record.tracking_number),
    tracking_url: orNull(record.tracking_url),
    note: orNull(record.note),
    project: orNull(record.project),
    icon: orNull(record.icon),
    tone: orNull(record.tone),
  }
}

export const shoppingItemToRecord = recordWriter<
  Partial<Omit<ShoppingItem, 'id'>>,
  Update<'shopping_items'>
>({
  title: same,
  room: orEmpty,
  link: orEmpty,
  shop: orEmpty,
  price: orZero,
  quantity: same,
  status: same,
  assignee: orEmpty,
  ordered_at: toStoredDate,
  ordered_by: orEmpty,
  delivery_date: toStoredDate,
  arrived_at: orEmpty,
  arrived_by: orEmpty,
  // '' clears a select, but the generated type does not allow it
  carrier: (carrier) => orEmpty(carrier) as ShoppingItemsCarrierOptions,
  tracking_number: orEmpty,
  tracking_url: orEmpty,
  note: orEmpty,
  project: orEmpty,
  // '' clears a select, but the generated type does not allow it
  icon: (icon) => orEmpty(icon) as ShoppingItemsIconOptions,
  tone: (tone) => orEmpty(tone) as ShoppingItemsToneOptions,
})
