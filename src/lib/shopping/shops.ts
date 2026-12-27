import { linkDomain, webLink } from './link'
import type { ShoppingStatus } from './order'

export type ShopItem = { shop: string | null; link: string | null; status: ShoppingStatus }

export type Shop = { key: string; name: string; count: number }

type ShopSource = Omit<ShopItem, 'status'>

export function shopName(item: ShopSource): string | null {
  if (item.shop !== null) return item.shop
  const url = item.link === null ? null : webLink(item.link)
  return url === null ? null : linkDomain(url)
}

// A name with a space is written, like Dr. Oetker, so its dot is no domain
function isDomain(name: string): boolean {
  return name.includes('.') && !/\s/.test(name)
}

const secondLevel = /^(co|com|org|net)$/

function shopKey(name: string): string {
  const lower = name.toLowerCase()
  if (!isDomain(lower)) return lower.replace(/\s+/g, '')
  const labels = lower
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .split('.')
  const ending = labels.at(-1)?.length === 2 && secondLevel.test(labels.at(-2) ?? '') ? 2 : 1
  return labels.at(-1 - ending) ?? lower
}

// A written name reads better than a domain, so ikea.com shows as IKEA
function displayName(spellings: ReadonlyMap<string, number>): string {
  const ranked = [...spellings].sort(
    ([a, countA], [b, countB]) =>
      Number(isDomain(a)) - Number(isDomain(b)) || countB - countA || a.localeCompare(b, 'de'),
  )
  return ranked[0]?.[0] ?? ''
}

function spellingsByShop(items: readonly ShopSource[]): Map<string, Map<string, number>> {
  const groups = new Map<string, Map<string, number>>()
  for (const item of items) {
    const name = shopName(item)
    if (name === null) continue
    const key = shopKey(name)
    const spellings = groups.get(key) ?? new Map<string, number>()
    spellings.set(name, (spellings.get(name) ?? 0) + 1)
    groups.set(key, spellings)
  }
  return groups
}

export function shopsOf(items: readonly ShopItem[]): Shop[] {
  const groups = spellingsByShop(items.filter((item) => item.status !== 'arrived'))
  return [...groups]
    .map(([key, spellings]) => ({
      key,
      name: displayName(spellings),
      count: [...spellings.values()].reduce((sum, count) => sum + count, 0),
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'de'))
}

export function filterByShop<T extends ShopSource>(items: readonly T[], key: string | null): T[] {
  if (key === null) return [...items]
  return items.filter((item) => {
    const name = shopName(item)
    return name !== null && shopKey(name) === key
  })
}

export function knownSpelling(name: string, items: readonly ShopSource[]): string {
  const spellings = spellingsByShop(items).get(shopKey(name))
  const known = spellings === undefined ? name : displayName(spellings)
  return isDomain(known) && !isDomain(name) ? name : known
}
