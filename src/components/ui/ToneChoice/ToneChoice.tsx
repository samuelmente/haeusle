import { Icon } from '@/components/ui/Icon/Icon'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { TileChoice } from '@/components/ui/TileChoice/TileChoice'
import { paletteTones, type PaletteTone } from '@/styles/tones'
import styles from './ToneChoice.module.css'

const toneNames = {
  brick: 'Ziegel',
  sky: 'Himmel',
  honey: 'Honig',
  sage: 'Salbei',
  berry: 'Beere',
  linen: 'Leinen',
} satisfies Record<PaletteTone, string>

type ToneChoiceProps = {
  label: string
  value: PaletteTone
  icon?: DuotoneIconName
  onChange: (tone: PaletteTone) => void
}

export function ToneChoice({ label, value, icon, onChange }: ToneChoiceProps) {
  return (
    <TileChoice
      label={label}
      options={paletteTones.map((tone) => ({
        value: tone,
        label: toneNames[tone],
        image:
          icon === undefined ? (
            <span className={styles.swatch} data-tone={tone}>
              {tone === value && <Icon name="check" />}
            </span>
          ) : (
            <Icon name={icon} weight="duotone" tone={tone} size="l" />
          ),
      }))}
      value={value}
      onChange={onChange}
      columns={paletteTones.length}
      optionLabel="hidden"
      look={icon === undefined ? 'bare' : 'icon'}
    />
  )
}
