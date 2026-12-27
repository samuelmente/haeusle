// Accents still count: Bäder and Bader differ
const collator = new Intl.Collator('de', { sensitivity: 'accent' })

export const compareNames: (a: string, b: string) => number = collator.compare

// Sorted here, the database puts Ä after Z
export function sortByName<T extends { name: string }>(entries: readonly T[]): T[] {
  return entries.toSorted((a, b) => compareNames(a.name, b.name))
}

export function sameName(a: string, b: string): boolean {
  return collator.compare(a, b) === 0
}

const listOf = new Intl.ListFormat('de', { type: 'conjunction' })
const SHOWN = 3

export function quotedNames(names: readonly string[]): string | null {
  if (names.length === 0) return null
  const more = names.length - SHOWN
  return listOf.format([
    ...names.slice(0, SHOWN).map((name) => `„${name}“`),
    ...(more > 0 ? [more === 1 ? '1 weiterer Eintrag' : `${more} weitere`] : []),
  ])
}
