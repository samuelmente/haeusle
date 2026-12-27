export const binColors = ['grey', 'brown', 'blue', 'yellow', 'green'] as const

export type BinColor = (typeof binColors)[number]

export const binColorNames: Record<BinColor, string> = {
  grey: 'Grau',
  brown: 'Braun',
  blue: 'Blau',
  yellow: 'Gelb',
  green: 'Grün',
}

export type BinSize = 'small' | 'medium' | 'large'

export type DrawnBin = { color: BinColor; size: BinSize }

export function binSize(liters: number | null): BinSize {
  if (liters === null) return 'medium'
  if (liters < 100) return 'small'
  return liters < 200 ? 'medium' : 'large'
}

export function drawnBin(bin: { color: BinColor; size_l: number | null }): DrawnBin {
  return { color: bin.color, size: binSize(bin.size_l) }
}
