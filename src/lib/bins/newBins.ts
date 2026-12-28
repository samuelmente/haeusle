import { binColors, type BinColor } from './drawn'
import { binNameTaken, takenBinName } from './names'

export const missingBinName = 'Die Tonne braucht einen Namen'

type NamedBin = { id: string; name: string }

type ChosenTitle = { title: string; choice: { bin: string | null } | null }

export type UsedNewBin<Bin> = {
  bin: Bin
  firstTitle: string
  onlyTitle: boolean
}

// A new bin exists only while a title belongs to it
export function usedNewBins<Bin extends NamedBin>(
  newBins: readonly Bin[],
  titles: readonly ChosenTitle[],
): UsedNewBin<Bin>[] {
  return newBins.flatMap((bin) => {
    const users = titles.filter(({ choice }) => choice?.bin === bin.id)
    const first = users[0]
    return first === undefined
      ? []
      : [{ bin, firstTitle: first.title, onlyTitle: users.length === 1 }]
  })
}

// A tap on another chip must not cost the name and color given so far
export function spareNewBin<Bin extends NamedBin>(
  added: readonly { bin: Bin; title: string }[],
  titles: readonly ChosenTitle[],
  title: string,
): Bin | undefined {
  return added.findLast(
    (entry) => entry.title === title && !titles.some(({ choice }) => choice?.bin === entry.bin.id),
  )?.bin
}

// After a lost answer a new bin is among the saved ones too, with the name it had then
export function withNewBins<Bin extends NamedBin>(
  saved: readonly Bin[],
  newBins: readonly Bin[],
): Bin[] {
  const ids = new Set(newBins.map(({ id }) => id))
  return [...saved.filter(({ id }) => !ids.has(id)), ...newBins]
}

export function newBinProblem(bin: NamedBin, bins: readonly NamedBin[]): string | null {
  if (bin.name === '') return missingBinName
  return binNameTaken(bins, bin.name, bin.id) ? takenBinName : null
}

export function newBinColor(count: number): BinColor {
  return binColors[count % binColors.length] ?? 'grey'
}
