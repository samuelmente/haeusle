import { iconFromTitle, type TitleIcon } from '@/lib/titleIcon'
import type { PaletteTone } from '@/styles/tones'

export function wishIcon<I extends string>(
  title: string,
  roomIcon: I | null,
): TitleIcon | I | 'package' {
  return iconFromTitle(title) ?? roomIcon ?? 'package'
}

const toneByIcon: Partial<Record<string, PaletteTone>> = {
  shower: 'sky',
  bathtub: 'sky',
  toilet: 'sky',
  drop: 'sky',
  'washing-machine': 'sky',
  plant: 'sage',
  tree: 'sage',
  flame: 'brick',
  thermometer: 'brick',
}

export function wishTone(icon: string): PaletteTone {
  return toneByIcon[icon] ?? 'linen'
}

type WishChoice<I> = { title: string; icon: I | null; tone: PaletteTone | null }

export function wishLook<I extends string>(
  { title, icon, tone }: WishChoice<I>,
  roomIcon: I | null,
): { icon: TitleIcon | I | 'package'; tone: PaletteTone } {
  const shown = icon ?? wishIcon(title, roomIcon)
  return { icon: shown, tone: tone ?? wishTone(shown) }
}
