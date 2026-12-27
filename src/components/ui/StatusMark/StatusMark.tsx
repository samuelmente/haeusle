import type { StatusTone } from '@/styles/tones'
import type { StatusMarkSize } from './StatusMark.variants'
import styles from './StatusMark.module.css'

type StatusMarkProps = {
  tone: StatusTone
  size?: StatusMarkSize
  children?: string
}

export function StatusMark({ tone, size = 'regular', children }: StatusMarkProps) {
  return (
    <span className={styles.mark} data-tone={tone} data-size={size}>
      <span className={styles.gable} />
      {children}
    </span>
  )
}
