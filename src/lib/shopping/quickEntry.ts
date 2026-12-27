// jobs runs this in Node without a bundler, hence the .ts imports
import { shoppingLimits } from './limits.ts'
import { linkDomain, webLink } from './link.ts'

export type LinkEntry = {
  title: string
  link: string | null
}

export type QuickEntry = LinkEntry & { shop: string | null }

function splitShop(words: readonly string[]): { words: string[]; shop: string | null } {
  const at = words.findIndex((word) => word.length > 1 && word.startsWith('@'))
  if (at === -1) return { words: [...words], shop: null }
  const shop = [words[at]?.slice(1), ...words.slice(at + 1)].join(' ')
  return { words: words.slice(0, at), shop }
}

export function parseQuickEntry(input: string): QuickEntry {
  const all = input.split(/\s+/).filter((word) => word !== '')
  const index = all.findIndex((word) => webLink(word) !== null)
  const link = all[index] ?? null
  const rest = all.toSpliced(index, index === -1 ? 0 : 1)
  const url = link === null ? null : webLink(link)
  const split = splitShop(rest)
  // Only a shop and nothing to buy: the text is the title
  const { words, shop } =
    split.words.length === 0 && url === null ? { words: rest, shop: null } : split
  const title = words.length > 0 ? words.join(' ') : url === null ? '' : linkDomain(url)
  return { title, link, shop }
}

export const sharedPlaceholder = 'Aus einer App geteilt'

const ikeaSentence = /^Hej,? schau dir mal dies (.+) von IKEA an\.?$/i

// iOS sometimes appends the link twice
export function parseSharedText(text: string): LinkEntry | null {
  const words = text.split(/\s+/).filter((word) => word !== '')
  if (words.length === 0) return null
  const link = words.find((word) => webLink(word) !== null) ?? null
  const name = words.filter((word) => webLink(word) === null).join(' ')
  const url = link === null ? null : webLink(link)
  const title =
    ikeaSentence.exec(name)?.[1] ?? (name === '' && url !== null ? linkDomain(url) : name)
  return { title: title.slice(0, shoppingLimits.title).trimEnd(), link }
}
