// Types only and with the extension, because the rules tests run this file in Node
import type { ShoppingItemsResponse } from './pocketbase-types.ts'

// Without page_data and page_html, up to 300 kB per item that only jobs reads
export const shoppingFields = [
  'id',
  'title',
  'room',
  'link',
  'shop',
  'price',
  'quantity',
  'status',
  'assignee',
  'ordered_at',
  'ordered_by',
  'delivery_date',
  'arrived_at',
  'arrived_by',
  'carrier',
  'tracking_number',
  'tracking_url',
  'note',
  'project',
  'icon',
  'tone',
] as const satisfies (keyof ShoppingItemsResponse)[]
