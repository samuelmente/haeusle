import type { ReactNode } from 'react'
import styles from './KeyFigures.module.css'

type KeyFiguresProps = {
  figures: readonly { label: string; value: ReactNode }[]
}

export function KeyFigures({ figures }: KeyFiguresProps) {
  return (
    <dl className={styles.figures}>
      {figures.map(({ label, value }) => (
        <div key={label} className={styles.figure}>
          <dt className={styles.label}>{label}</dt>
          <dd className={styles.value}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
