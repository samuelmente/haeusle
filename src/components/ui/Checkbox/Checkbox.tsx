import { useState } from 'react'
import type { CheckboxEdge } from './Checkbox.variants'
import styles from './Checkbox.module.css'

type CheckboxProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  edge?: CheckboxEdge
}

export function Checkbox({ checked, onChange, label, edge = 'inset' }: CheckboxProps) {
  // Set on a change only. A list that loads with done todos must not animate
  const [popping, setPopping] = useState(false)
  const [shownChecked, setShownChecked] = useState(checked)
  if (checked !== shownChecked) {
    setShownChecked(checked)
    setPopping(checked)
  }

  return (
    <span className={styles.checkbox} data-edge={edge}>
      <input
        type="checkbox"
        className={styles.input}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
      />
      <span
        className={styles.box}
        aria-hidden="true"
        data-pop={popping}
        onAnimationEnd={() => setPopping(false)}
      >
        <svg className={styles.mark} viewBox="0 0 16 16">
          {/* pathLength lets the CSS draw the line from 0 to 1 */}
          <path d="M3 8.5 6.5 12 13 4.5" pathLength={1} />
        </svg>
      </span>
    </span>
  )
}
