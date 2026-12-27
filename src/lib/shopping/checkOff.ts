import type { ShoppingFilter } from './filter'
import type { ShoppingStatus } from './order'
import { statusChanges, type StatusChanges } from './status'

export function checkOff(
  item: { status: ShoppingStatus },
  filter: ShoppingFilter,
  now: Date,
  me: string | null,
): StatusChanges {
  return statusChanges(item, filter === 'store' ? 'arrived' : 'ordered', now, me)
}
