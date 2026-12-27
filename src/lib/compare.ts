// Ties return 0 and the stable sort keeps input order
export function nullsLast(
  a: string | null,
  b: string | null,
  compare: (a: string, b: string) => number,
): number {
  if (a === b) return 0
  if (a === null) return 1
  if (b === null) return -1
  return compare(a, b)
}

export function byDay(a: string, b: string): number {
  if (a === b) return 0
  return a < b ? -1 : 1
}
