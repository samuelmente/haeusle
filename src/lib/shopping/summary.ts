import type { CalendarDay } from '@/lib/calendarDay'
import { counted } from '@/lib/counted'
import { deliveryLabel } from './deliveryLabel'
import { countToBuy, groupShoppingItems, type OrderableShoppingItem } from './order'

export type SummarizableShoppingItem = OrderableShoppingItem & { title: string }

export type ShoppingSummary = {
  title: string
  detail: string | null
}

// deliveryLabel is capitalized for the start of a sentence, the card uses it mid-sentence
const relativeDays = new Set(['Gestern', 'Heute', 'Morgen'])

function inSentence(label: string): string {
  return relativeDays.has(label) ? label.toLowerCase() : label
}

export function shoppingSummary(
  items: readonly SummarizableShoppingItem[],
  today: CalendarDay,
): ShoppingSummary | null {
  const { onTheWay, toBuy } = groupShoppingItems(items)
  const counts = [
    counted(onTheWay.length, 'Paket unterwegs', 'Pakete unterwegs'),
    counted(toBuy.length, 'Ding zu kaufen', 'Dinge zu kaufen'),
  ].filter((count) => count !== null)

  const next = onTheWay[0]
  const label = next === undefined ? null : deliveryLabel(next.delivery_date, today)
  if (next !== undefined && next.delivery_date !== null && label !== null) {
    const day = inSentence(label.label)
    const arrival = next.delivery_date < today ? `sollte ${day} kommen` : `kommt ${day}`
    return { title: `${next.title} ${arrival}`, detail: counts.join(' · ') }
  }

  const [title, detail] = counts
  if (title === undefined) return null
  return { title, detail: detail ?? null }
}

export function toBuyLabel(items: readonly OrderableShoppingItem[]): string {
  return counted(countToBuy(items), 'Ding zu kaufen', 'Dinge zu kaufen') ?? 'Nichts zu kaufen'
}
