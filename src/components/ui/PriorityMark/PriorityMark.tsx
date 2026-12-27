import type { Priority } from './PriorityMark.variants'
import styles from './PriorityMark.module.css'

type PriorityMarkProps = {
  priority: Priority
}

const labels = {
  high: 'Priorität hoch',
  medium: 'Priorität mittel',
  low: 'Priorität niedrig',
} satisfies Record<Priority, string>

export function PriorityMark({ priority }: PriorityMarkProps) {
  return (
    <span className={styles.mark} data-priority={priority} role="img" aria-label={labels[priority]}>
      {priority !== 'low' && <span className={styles.gable} />}
    </span>
  )
}
