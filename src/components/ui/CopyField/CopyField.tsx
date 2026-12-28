import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import type { LegendDisplay } from '@/styles/legends'
import styles from './CopyField.module.css'

type CopyFieldProps = {
  label: string
  value: string
  labelDisplay?: LegendDisplay
}

type Outcome = 'copied' | 'failed'

const texts = [
  { shownFor: null, text: 'Kopieren' },
  { shownFor: 'copied', text: 'Kopiert' },
  { shownFor: 'failed', text: 'Fehler' },
] as const

const announcements = { copied: 'kopiert', failed: 'nicht kopiert' } as const

export function CopyField({ label, value, labelDisplay = 'visible' }: CopyFieldProps) {
  const [outcome, setOutcome] = useState<Outcome | null>(null)

  useEffect(() => {
    if (outcome === null) return
    const timer = setTimeout(() => setOutcome(null), 2000)
    return () => clearTimeout(timer)
  }, [outcome])

  return (
    <div className={styles.field}>
      <span className={styles.label} data-legend={labelDisplay}>
        {label}
      </span>
      <div className={styles.box}>
        <code className={styles.value}>{value}</code>
        <Button
          type="button"
          variant="ghost"
          size="small"
          aria-label={`${label} kopieren`}
          onClick={() => {
            const report = (next: Outcome) => {
              setOutcome(next)
              document.ariaNotify(`${label} ${announcements[next]}`)
            }
            navigator.clipboard.writeText(value).then(
              () => report('copied'),
              () => report('failed'),
            )
          }}
        >
          <span className={styles.texts}>
            {texts.map(({ shownFor, text }) => (
              <span key={text} data-shown={shownFor === outcome}>
                {text}
              </span>
            ))}
          </span>
        </Button>
      </div>
    </div>
  )
}
