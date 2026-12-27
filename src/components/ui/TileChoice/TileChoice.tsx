import { useId, type CSSProperties, type ReactNode } from 'react'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import type { TileChoiceLook, TileChoiceOptionLabel } from './TileChoice.variants'
import styles from './TileChoice.module.css'

type TileChoiceProps<T extends string> = {
  label: string
  options: readonly { value: T; label: string; image: ReactNode }[]
  // Null leaves every tile unchosen
  value: T | null
  onChange: (value: T) => void
  columns?: number
  optionLabel?: TileChoiceOptionLabel
  look?: TileChoiceLook
  hint?: string
}

export function TileChoice<T extends string>({
  label,
  options,
  value,
  onChange,
  columns,
  optionLabel = 'visible',
  look = 'framed',
  hint,
}: TileChoiceProps<T>) {
  const name = useId()
  const hintId = useId()

  return (
    <fieldset className={styles.choice} aria-describedby={hint === undefined ? undefined : hintId}>
      <legend>{label}</legend>
      <div
        className={styles.tiles}
        data-columns={columns === undefined ? 'auto' : 'fixed'}
        style={{ '--tile-choice-columns': columns } as CSSProperties}
      >
        {options.map((option) => (
          <label key={option.value} className={styles.tile} data-look={look}>
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={option.value}
              aria-label={optionLabel === 'hidden' ? option.label : undefined}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.image} aria-hidden="true">
              {option.image}
            </span>
            {optionLabel === 'visible' && option.label}
          </label>
        ))}
      </div>
      <FieldNote id={hintId} kind="hint">
        {hint}
      </FieldNote>
    </fieldset>
  )
}
