import { useId, useState } from 'react'
import { paletteTones } from '@/styles/tones'
import styles from './SegmentBar.module.css'
import type { SegmentBarCelebration } from './SegmentBar.variants'

type SegmentBarProps = {
  label: string
  value: number
  max: number
  celebration: SegmentBarCelebration
}

const confettiTones = paletteTones.filter((tone) => tone !== 'linen')
const confettiPieces = Array.from(
  { length: 18 },
  (_, index) => confettiTones[index % confettiTones.length],
)

export function SegmentBar({ label, value, max, celebration }: SegmentBarProps) {
  const labelId = useId()
  // Opening a full bar or adding a done segment does not celebrate, filling it does
  const [previous, setPrevious] = useState({ value, max })
  const [bursts, setBursts] = useState(0)
  if (value !== previous.value || max !== previous.max) {
    setPrevious({ value, max })
    const filled = value === max && max === previous.max && previous.value < max
    if (celebration === 'confetti' && filled) setBursts(bursts + 1)
  }

  return (
    <div className={styles.bar}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <div className={styles.stage}>
        <div
          className={styles.track}
          role="progressbar"
          aria-labelledby={labelId}
          aria-valuemin={0}
          aria-valuenow={value}
          aria-valuemax={max}
        >
          {Array.from({ length: max }, (_, index) => (
            <span
              key={index}
              className={styles.segment}
              data-state={index < value ? 'done' : 'open'}
            />
          ))}
        </div>
        {bursts > 0 && (
          <div key={bursts} className={styles.confetti} aria-hidden="true">
            {confettiPieces.map((tone, index) => (
              <span key={index} className={styles.piece} data-tone={tone} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
