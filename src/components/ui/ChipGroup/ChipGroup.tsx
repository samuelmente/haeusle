import { useId, type ReactNode } from 'react'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import type { LegendDisplay } from '@/styles/legends'
import type { ChipGroupLayout } from './ChipGroup.variants'
import styles from './ChipGroup.module.css'

type ChipOption<T extends string | number> = {
  value: T
  label: string
  leading?: ReactNode
  count?: number
}

type ChipGroupProps<T extends string | number> = {
  label: string
  options: readonly ChipOption<T>[]
  none?: { label: string; onSelect: () => void }
  value: T | null
  onChange: (value: T) => void
  add?: ReactNode
  after?: ReactNode
  hint?: ReactNode
  error?: string
  layout?: ChipGroupLayout
  legend?: LegendDisplay
}

export function ChipGroup<T extends string | number>({
  label,
  options,
  none,
  value,
  onChange,
  add,
  after,
  hint,
  error,
  layout = 'wrap',
  legend = 'visible',
}: ChipGroupProps<T>) {
  const name = useId()
  const hintId = useId()
  const errorId = useId()
  const describedBy = [hint ? hintId : '', error === undefined ? '' : errorId].join(' ').trim()
  const noneChip = none && (
    <Chip name={name} label={none.label} checked={value === null} onSelect={none.onSelect} />
  )

  return (
    <fieldset
      className={styles.group}
      data-invalid={error !== undefined}
      aria-describedby={describedBy === '' ? undefined : describedBy}
    >
      <legend className={styles.legend} data-legend={legend}>
        {label}
      </legend>
      <div className={styles.chips} data-layout={layout}>
        {/* A scrolling row would hide the way back to all at its far end */}
        {layout === 'scroll' && noneChip}
        {options.map((option) => (
          <Chip
            key={option.value}
            name={name}
            label={option.label}
            count={option.count}
            checked={option.value === value}
            onSelect={() => onChange(option.value)}
          >
            {option.leading !== undefined && (
              // The label names the chip, an avatar would read it twice
              <span className={styles.leading} aria-hidden="true">
                {option.leading}
              </span>
            )}
          </Chip>
        ))}
        {layout === 'wrap' && noneChip}
        {add}
      </div>
      {after}
      <FieldNote id={hintId} kind="hint">
        {hint}
      </FieldNote>
      <FieldNote id={errorId} kind="error">
        {error}
      </FieldNote>
    </fieldset>
  )
}

type ChipProps = {
  name: string
  label: string
  count?: number
  checked: boolean
  onSelect: () => void
  children?: ReactNode
}

function Chip({ name, label, count, checked, onSelect, children }: ChipProps) {
  return (
    <label className={styles.chip}>
      <input
        type="radio"
        className={styles.input}
        name={name}
        checked={checked}
        onChange={onSelect}
      />
      {children}
      {label} {count !== undefined && <span className={styles.count}>{count}</span>}
    </label>
  )
}
