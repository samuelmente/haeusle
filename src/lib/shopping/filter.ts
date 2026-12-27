export type ShoppingFilter = 'all' | 'store' | 'online'

export function filterShoppingItems<T extends { link: string | null }>(
  items: readonly T[],
  filter: ShoppingFilter,
): T[] {
  switch (filter) {
    case 'all':
      return [...items]
    case 'store':
      return items.filter((item) => item.link === null)
    case 'online':
      return items.filter((item) => item.link !== null)
  }
}
