// jobs runs this in Node without a bundler, hence the .ts imports
import { shoppingLimits } from './limits.ts'
import { linkDomain } from './link.ts'
import { isEntry, type Entry } from '../entry.ts'
import { cents, centsFromDigits, parseEuro, type Cents } from '../money.ts'

// Not the title element: bot walls have one too
export type ShopPage = {
  structured: readonly unknown[]
  meta: Readonly<Record<string, string>>
  shown?: { title?: string | null; price?: string | null }
}

export type LinkInfo = {
  title: string | null
  price: Cents | null
  shop: string | null
}

function hasType(entry: Entry, type: string): boolean {
  const types = entry['@type']
  return types === type || (Array.isArray(types) && types.includes(type))
}

// Caps the search depth so a huge block cannot stall it
const SEARCH_DEPTH = 6

function findProduct(value: unknown, depth = 0): Entry | null {
  if (depth > SEARCH_DEPTH) return null
  const children = Array.isArray(value) ? value : isEntry(value) ? Object.values(value) : []
  if (isEntry(value) && hasType(value, 'Product')) return value
  for (const child of children) {
    const found = findProduct(child, depth + 1)
    if (found !== null) return found
  }
  return null
}

const namedEntities: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    const point = code.startsWith('#x')
      ? Number.parseInt(code.slice(2), 16)
      : code.startsWith('#')
        ? Number(code.slice(1))
        : null
    if (point === null) return namedEntities[code.toLowerCase()] ?? match
    return point <= 0x10ffff ? String.fromCodePoint(point) : match
  })
}

function readText(value: unknown, limit: number): string | null {
  if (typeof value !== 'string') return null
  const text = decodeEntities(value).replace(/\s+/g, ' ').trim()
  return text === '' ? null : text.slice(0, limit).trimEnd()
}

const pagePrice = /^(\d+)(?:\.(\d+))?$/

// Schema.org writes a decimal point, some German shops put their own format there
function readPagePrice(text: string): Cents | null {
  if (text.includes(',')) return parseEuro(text)
  const match = pagePrice.exec(text.replaceAll('€', '').trim())
  if (match === null) return null
  const [, euros = '', fraction = ''] = match
  return centsFromDigits(euros, fraction)
}

function validPrice(amount: Cents | null): Cents | null {
  return amount !== null && amount > 0 && Number.isSafeInteger(amount) ? amount : null
}

function readCents(value: unknown): Cents | null {
  const amount =
    typeof value === 'number'
      ? cents(value * 100)
      : typeof value === 'string'
        ? readPagePrice(value.trim())
        : null
  return validPrice(amount)
}

function offerPrice(offer: unknown): Cents | null {
  if (!isEntry(offer)) return null
  if (offer.priceCurrency !== undefined && offer.priceCurrency !== 'EUR') return null
  const specification = isEntry(offer.priceSpecification) ? offer.priceSpecification.price : null
  return readCents(offer.price) ?? readCents(offer.lowPrice) ?? readCents(specification)
}

function asList(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [value]
}

function productPrice(product: Entry | null): Cents | null {
  if (product === null) return null
  for (const offer of asList(product.offers)) {
    const price = offerPrice(offer)
    if (price !== null) return price
  }
  return null
}

function productShop(product: Entry | null): string | null {
  if (product === null) return null
  for (const offer of asList(product.offers)) {
    if (isEntry(offer) && isEntry(offer.seller)) {
      const shop = readText(offer.seller.name, shoppingLimits.shop)
      if (shop !== null) return shop
    }
  }
  return null
}

export const productMetaKeys = {
  title: 'og:title',
  shop: 'og:site_name',
  price: 'product:price:amount',
  currency: 'product:price:currency',
  fallbackPrice: 'og:price:amount',
  fallbackCurrency: 'og:price:currency',
} as const

function metaPrice(meta: ShopPage['meta']): Cents | null {
  const currency = meta[productMetaKeys.currency] ?? meta[productMetaKeys.fallbackCurrency]
  if (currency !== undefined && currency !== 'EUR') return null
  return readCents(meta[productMetaKeys.price] ?? meta[productMetaKeys.fallbackPrice])
}

// Amazon prefixes og:title with its own name
export function readLinkInfo(page: ShopPage): LinkInfo {
  const product = findProduct(page.structured)
  return {
    title:
      readText(product?.name, shoppingLimits.title) ??
      readText(page.shown?.title, shoppingLimits.title) ??
      readText(page.meta[productMetaKeys.title], shoppingLimits.title),
    price:
      productPrice(product) ??
      validPrice(parseEuro(page.shown?.price ?? '')) ??
      metaPrice(page.meta),
    shop: productShop(product) ?? readText(page.meta[productMetaKeys.shop], shoppingLimits.shop),
  }
}

export type LinkFields = {
  title: string
  price: Cents | null
  shop: string | null
}

export type LinkChanges = { title?: string; price?: Cents; shop?: string }

function titleEmpty(item: LinkFields & { link: URL }): boolean {
  return item.title === '' || item.title === linkDomain(item.link)
}

export function hasEmptyFields(item: LinkFields & { link: URL }): boolean {
  return titleEmpty(item) || item.price === null || item.shop === null
}

export function emptyFieldsFrom(item: LinkFields & { link: URL }, info: LinkInfo): LinkChanges {
  const changes: LinkChanges = {}
  if (titleEmpty(item) && info.title !== null) changes.title = info.title
  if (item.price === null && info.price !== null) changes.price = info.price
  if (item.shop === null) changes.shop = info.shop ?? linkDomain(item.link)
  return changes
}
