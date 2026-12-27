import type { CalendarDay } from '@/lib/calendarDay'
import type { Cents } from '@/lib/money'
import { deliveryLabel, type DeliveryLabel } from './deliveryLabel'
import { webLink } from './link'
import { shopName } from './shops'
import type { OrderableShoppingItem } from './order'
import { totalPrice } from './total'
import type { TitleIcon } from '@/lib/titleIcon'
import type { PaletteTone } from '@/styles/tones'
import { trackingUrl, type TrackableItem } from './tracking'
import { wishLook } from './wishIcon'

export type ViewableShoppingItem<I = string> = OrderableShoppingItem &
  TrackableItem & {
    title: string
    link: string | null
    price: Cents | null
    quantity: number
    room: string | null
    assignee: string | null
    icon: I | null
    tone: PaletteTone | null
  }

export type ShoppingRowView<P, I> = { title: string } & (
  | {
      status: 'to_buy'
      shop: { label: string; href: string | null } | null
      quantity: number
      room: string | null
      amount: Cents | null
      person: P | null
    }
  | {
      status: 'ordered'
      delivery: DeliveryLabel | null
      trackingUrl: string | null
      amount: Cents | null
    }
  | {
      status: 'wish'
      icon: I | TitleIcon | 'package'
      tone: PaletteTone
      room: string | null
      amount: Cents | null
    }
  | {
      status: 'arrived'
      room: string | null
    }
)

export type ShoppingRowContext<P, I> = {
  people: readonly P[]
  rooms: readonly { id: string; name: string; icon: I }[]
  today: CalendarDay
}

function shopOf(item: ViewableShoppingItem): { label: string; href: string | null } | null {
  const label = shopName(item)
  if (label === null) return null
  return { label, href: item.link !== null && webLink(item.link) !== null ? item.link : null }
}

export function shoppingRowView<P extends { id: string }, I extends string>(
  item: ViewableShoppingItem<I>,
  { people, rooms, today }: ShoppingRowContext<P, I>,
): ShoppingRowView<P, I> {
  const title = item.title
  const room = rooms.find((candidate) => candidate.id === item.room) ?? null
  const amount = item.price === null ? null : totalPrice([item])

  switch (item.status) {
    case 'to_buy':
      return {
        status: 'to_buy',
        title,
        shop: shopOf(item),
        quantity: item.quantity,
        room: room?.name ?? null,
        amount,
        person: people.find((person) => person.id === item.assignee) ?? null,
      }
    case 'ordered':
      return {
        status: 'ordered',
        title,
        delivery: deliveryLabel(item.delivery_date, today),
        trackingUrl: trackingUrl(item),
        amount,
      }
    case 'wish':
      return {
        status: 'wish',
        title,
        ...wishLook(item, room?.icon ?? null),
        room: room?.name ?? null,
        amount,
      }
    case 'arrived':
      return { status: 'arrived', title, room: room?.name ?? null }
  }
}
