import { useId, type CSSProperties, type ReactNode } from 'react'
import type { LegendDisplay } from '@/styles/legends'
import styles from './SegmentedControl.module.css'

type SegmentedControlProps<T extends string> = {
  label: string
  options: readonly { value: T; label: string; icon?: ReactNode }[]
  value: T
  onChange: (value: T) => void
  legend?: LegendDisplay
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  legend = 'visible',
}: SegmentedControlProps<T>) {
  const name = useId()

  return (
    <fieldset>
      <legend className={styles.legend} data-legend={legend}>
        {label}
      </legend>
      <div className={styles.segments} style={{ '--segment-anchor': `--${name}` } as CSSProperties}>
        {options.some((option) => option.value === value) && (
          <span className={styles.fill} aria-hidden="true" />
        )}
        {options.map((option) => (
          <label key={option.value} className={styles.segment}>
            <input
              type="radio"
              className={styles.input}
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {/* A label on the icon would make screen readers say it twice */}
            {option.icon && (
              <span className={styles.icon} aria-hidden="true">
                {option.icon}
              </span>
            )}
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
