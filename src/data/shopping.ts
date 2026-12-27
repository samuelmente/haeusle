import type { CalendarDay } from '@/lib/calendarDay'
import type { Cents } from '@/lib/money'
import { useSuspenseQuery } from '@tanstack/react-query'
import { checkOff } from '@/lib/shopping/checkOff'
import type { ShoppingFilter } from '@/lib/shopping/filter'
import { shoppingLimits } from '@/lib/shopping/limits'
import { knownSpelling } from '@/lib/shopping/shops'
import type { ShoppingStatus } from '@/lib/shopping/order'
import type { QuickEntry } from '@/lib/shopping/quickEntry'
import { statusChanges } from '@/lib/shopping/status'
import type { Carrier } from '@/lib/shopping/tracking'
import { recentSince } from '@/lib/recent'
import type { PaletteTone } from '@/styles/tones'
import { useAuth } from './auth'
import { collections } from './collections'
import { listWindow, useListedEntry } from './listWindow'
import { ShoppingItemsIconOptions } from './pocketbase-types'
import { newRecordId } from './recordId'
import { saveChanges } from './saveChange'

export type ShoppingItem = {
  id: string
  title: string
  room: string | null
  link: string | null
  shop: string | null
  price: Cents | null
  quantity: number
  status: ShoppingStatus
  assignee: string | null
  ordered_at: CalendarDay | null
  ordered_by: string | null
  delivery_date: CalendarDay | null
  arrived_at: string | null
  arrived_by: string | null
  carrier: Carrier | null
  tracking_number: string | null
  tracking_url: string | null
  note: string | null
  project: string | null
  icon: ShoppingItemsIconOptions | null
  tone: PaletteTone | null
}

export const shoppingIcons = Object.values(ShoppingItemsIconOptions)

// Only actOnItem and setStatus may change status, when and by whom it was ordered and arrived
export type ShoppingChanges = Partial<
  Omit<ShoppingItem, 'id' | 'status' | 'ordered_at' | 'ordered_by' | 'arrived_at' | 'arrived_by'>
>

const shoppingWindow = listWindow({
  collection: collections.shopping_items,
  open: 'status != "arrived"',
  done: 'status = "arrived"',
  doneAt: 'arrived_at',
  recentSince,
  inProjects: true,
})

export const shoppingQuery = shoppingWindow.query

export const projectShoppingQuery = shoppingWindow.projectQuery

export function useShoppingItem(id: string): ShoppingItem | null | undefined {
  return useListedEntry(useSuspenseQuery(shoppingQuery).data, id, shoppingWindow.olderQuery)
}

export function useShopping() {
  const { data: items } = useSuspenseQuery(shoppingQuery)
  const { userId: me } = useAuth()

  const changeItem = (id: string, changes: Partial<Omit<ShoppingItem, 'id'>>) =>
    saveChanges([collections.shopping_items.update(id, changes)])

  const addItem = (
    { title, link, shop }: QuickEntry,
    relation: Partial<Pick<ShoppingItem, 'project' | 'room'>> = {},
  ) => {
    const item: ShoppingItem = {
      id: newRecordId(),
      // The field holds name and link together, so its maxLength cannot cap the title
      title: title.slice(0, shoppingLimits.title).trimEnd(),
      room: null,
      link,
      shop:
        shop === null ? null : knownSpelling(shop, items).slice(0, shoppingLimits.shop).trimEnd(),
      price: null,
      quantity: 1,
      status: 'to_buy',
      assignee: null,
      ordered_at: null,
      ordered_by: null,
      delivery_date: null,
      arrived_at: null,
      arrived_by: null,
      carrier: null,
      tracking_number: null,
      tracking_url: null,
      note: null,
      project: null,
      icon: null,
      tone: null,
      ...relation,
    }
    saveChanges([collections.shopping_items.create(item)])
    return item.id
  }

  const setStatus = (id: string, status: ShoppingStatus) => {
    const item = items.find((candidate) => candidate.id === id)
    if (item) changeItem(id, statusChanges(item, status, new Date(), me))
  }

  const actOnItem = (id: string, filter: ShoppingFilter) => {
    const item = items.find((candidate) => candidate.id === id)
    if (item === undefined) return
    const now = new Date()
    if (item.status === 'to_buy') changeItem(id, checkOff(item, filter, now, me))
    else
      changeItem(id, statusChanges(item, item.status === 'ordered' ? 'arrived' : 'to_buy', now, me))
  }

  const deleteItem = (id: string) => saveChanges([collections.shopping_items.remove(id)])

  return {
    items,
    addItem,
    setStatus,
    actOnItem,
    updateItem: (id: string, changes: ShoppingChanges) => changeItem(id, changes),
    deleteItem,
    loadOlder: shoppingWindow.loadOlder,
  }
}
