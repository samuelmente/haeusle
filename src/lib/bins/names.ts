import { sameName } from '@/lib/names'

export const takenBinName = 'Diese Tonne gibt es schon'

export function binNameTaken(
  bins: readonly { id: string; name: string }[],
  name: string,
  ownId: string | null,
): boolean {
  return bins.some((bin) => bin.id !== ownId && sameName(bin.name, name))
}
