import { BinShape } from '@/components/blocks/BinShape/BinShape'
import { TileChoice } from '@/components/ui/TileChoice/TileChoice'
import { binColorNames, binColors, type BinColor } from '@/lib/bins/drawn'
import styles from './BinColorChoice.module.css'

type BinColorChoiceProps = {
  value: BinColor
  onChange: (color: BinColor) => void
}

export function BinColorChoice({ value, onChange }: BinColorChoiceProps) {
  return (
    <TileChoice
      label="Welche Farbe hat sie?"
      options={binColors.map((color) => ({
        value: color,
        label: binColorNames[color],
        image: (
          // Must match the points in BinShape
          <svg className={styles.bin} viewBox="6 8 22 31">
            <BinShape color={color} />
          </svg>
        ),
      }))}
      value={value}
      onChange={onChange}
      columns={5}
    />
  )
}
