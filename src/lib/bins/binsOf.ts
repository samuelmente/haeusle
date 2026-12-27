import { drawnBin, type BinColor, type DrawnBin } from './drawn.ts'
import type { NamedPickup } from './pickup.ts'

export type ShownBin = { id: string; name: string; color: BinColor; size_l: number | null }

const listOf = new Intl.ListFormat('de', { type: 'conjunction' })

export function binsOf(pickups: readonly NamedPickup[], bins: readonly ShownBin[]) {
  const shown = new Map<string, DrawnBin>()
  for (const pickup of pickups) {
    const bin = bins.find((candidate) => candidate.id === pickup.bin)
    if (bin !== undefined) shown.set(pickup.label ?? bin.name, drawnBin(bin))
  }
  return {
    bins: [...shown.values()],
    title: listOf.format(shown.keys()),
  }
}
