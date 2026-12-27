import { useState } from 'react'
import styles from './RollingNumber.module.css'

type RollingNumberProps = {
  value: number
}

export function RollingNumber({ value }: RollingNumberProps) {
  const [shown, setShown] = useState({ value, previous: value })
  if (shown.value !== value) {
    setShown({ value, previous: shown.value })
  }

  const digits = String(value).split('')
  const previousDigits = String(shown.previous).split('')
  const changed = shown.previous !== value

  return (
    <span className={styles.number} data-direction={value > shown.previous ? 'up' : 'down'}>
      {digits.map((digit, index) => {
        const place = digits.length - 1 - index
        const before = previousDigits[previousDigits.length - 1 - place]
        const rolls = changed && before !== digit
        return (
          // A new key remounts the slot and replays the roll
          <span key={`${place}-${digit}`} className={styles.slot}>
            {rolls && before !== undefined && (
              <span className={styles.leaving} aria-hidden="true">
                {before}
              </span>
            )}
            <span className={styles.digit} data-rolls={rolls}>
              {digit}
            </span>
          </span>
        )
      })}
    </span>
  )
}
