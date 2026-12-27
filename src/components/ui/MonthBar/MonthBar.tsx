import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import type { PaletteTone } from '@/styles/tones'
import styles from './MonthBar.module.css'

type MonthBarProps = {
  months: readonly { month: string; planned: boolean }[]
  label: string
  tone: PaletteTone
}

export function MonthBar({ months, label, tone }: MonthBarProps) {
  return (
    <span className={styles.bar} data-tone={tone} role="img" aria-label={label}>
      {months.map(({ month, planned }) => (
        <span key={month} className={styles.month}>
          {planned ? (
            <span className={styles.gable} />
          ) : (
            format(parseISO(`${month}-01`), 'MMMMM', { locale: de })
          )}
        </span>
      ))}
    </span>
  )
}
