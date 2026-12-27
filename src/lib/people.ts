import { paletteTones, type PaletteTone } from '@/styles/tones'

export function freeTone(taken: readonly PaletteTone[]): PaletteTone {
  return paletteTones.find((tone) => !taken.includes(tone)) ?? paletteTones[0]
}

export function firstInitial(name: string): string {
  const [first = ''] = name.trim()
  return first.toUpperCase()
}
