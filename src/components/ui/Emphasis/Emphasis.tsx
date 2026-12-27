import type { ReactNode } from 'react'
import type { EmphasisTone } from './Emphasis.variants'
import styles from './Emphasis.module.css'

type EmphasisProps = {
  tone: EmphasisTone | null
  children: ReactNode
}

export function Emphasis({ tone, children }: EmphasisProps) {
  return (
    <span className={styles.emphasis} data-tone={tone}>
      {children}
    </span>
  )
}
