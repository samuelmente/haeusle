import type { ShoppingItemsResponse } from '../../src/data/pocketbase-types.ts'
import { hasEmptyFields } from '../../src/lib/shopping/linkInfo.ts'
import { cleanLink, isShortLink, linkDomain, webLink } from '../../src/lib/shopping/link.ts'
import { parseSharedText, sharedPlaceholder } from '../../src/lib/shopping/quickEntry.ts'
import { centsOrNull, orNull } from '../../src/lib/recordFields.ts'

export type ShoppingRecord = Pick<
  ShoppingItemsResponse,
  'id' | 'title' | 'link' | 'link_checked' | 'price' | 'shop' | 'page_data' | 'page_html'
>

export function linkFields(record: ShoppingRecord) {
  return {
    title: record.title,
    price: centsOrNull(record.price),
    shop: orNull(record.shop),
  }
}

export function isStandIn(title: string, link: URL | null): boolean {
  return title === sharedPlaceholder || (link !== null && title === linkDomain(link))
}

function hasSent(record: ShoppingRecord): boolean {
  return record.page_data != null || record.page_html !== ''
}

export const catchUpFilter =
  'page_html != "" || page_data != null || (status != "arrived" && link != "" && link != link_checked)'

export type LinkTask =
  | { kind: 'none' }
  | { kind: 'text'; title: string | null }
  | { kind: 'fill'; link: URL; sharedTitle: string | null }

// link_checked survives restarts, so a field cleared by hand stays empty
export function linkTask(record: ShoppingRecord, lastLink: string | undefined): LinkTask {
  const shared = typeof record.page_data === 'string' ? parseSharedText(record.page_data) : null
  const link = webLink(record.link) ?? (shared?.link ? webLink(shared.link) : null)
  const sent = hasSent(record)
  if (link === null) {
    return sent ? { kind: 'text', title: shared?.title ?? null } : { kind: 'none' }
  }
  const due =
    record.link_checked !== record.link &&
    lastLink !== record.link &&
    (hasEmptyFields({ ...linkFields(record), link }) ||
      isShortLink(link) ||
      cleanLink(link).href !== record.link)
  if (!sent && !due) return { kind: 'none' }
  return { kind: 'fill', link, sharedTitle: shared?.title ?? null }
}
