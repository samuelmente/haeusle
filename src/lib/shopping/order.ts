import type { CalendarDay } from '../calendarDay.ts'
import { byDay, nullsLast } from '../compare.ts'
import { compareNames } from '../names.ts'

export type ShoppingStatus = 'wish' | 'to_buy' | 'ordered' | 'arrived'

export type OrderableShoppingItem = {
  status: ShoppingStatus
  shop: string | null
  delivery_date: CalendarDay | null
  arrived_at: string | null
}

export type ShoppingGroups<T> = {
  toBuy: T[]
  onTheWay: T[]
  wishes: T[]
  arrived: T[]
}

const groupOf = {
  to_buy: 'toBuy',
  ordered: 'onTheWay',
  wish: 'wishes',
  arrived: 'arrived',
} as const satisfies Record<ShoppingStatus, keyof ShoppingGroups<unknown>>

export function groupShoppingItems<T extends OrderableShoppingItem>(
  items: readonly T[],
): ShoppingGroups<T> {
  const groups: ShoppingGroups<T> = { toBuy: [], onTheWay: [], wishes: [], arrived: [] }
  for (const item of items) {
    groups[groupOf[item.status]].push(item)
  }

  groups.toBuy.sort((a, b) => nullsLast(a.shop, b.shop, compareNames))
  groups.onTheWay.sort((a, b) => nullsLast(a.delivery_date, b.delivery_date, byDay))
  groups.arrived.sort((a, b) => nullsLast(a.arrived_at, b.arrived_at, (x, y) => byDay(y, x)))
  return groups
}

export function countToBuy(items: readonly { status: ShoppingStatus }[]): number {
  return items.filter((item) => item.status === 'to_buy').length
}
