import { cents, type Cents } from '@/lib/money'

export type PricedItem = {
  price: Cents | null
  quantity: number
}

export function totalPrice(items: readonly PricedItem[]): Cents {
  let total = 0
  for (const item of items) {
    if (item.price !== null) total += item.price * item.quantity
  }
  return cents(total)
}
