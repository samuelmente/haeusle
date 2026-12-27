import type { StepBarLabels } from './StepBar.variants'
import styles from './StepBar.module.css'

type StepBarProps = {
  label: string
  steps: readonly string[]
  current: number
  labels?: StepBarLabels
}

export function StepBar({ label, steps, current, labels = 'visible' }: StepBarProps) {
  return (
    <ol role="list" className={styles.steps} aria-label={label}>
      {steps.map((step, index) => (
        <li
          key={step}
          className={styles.step}
          data-state={index < current ? 'done' : index === current ? 'current' : 'ahead'}
          aria-current={index === current ? 'step' : undefined}
        >
          <span className={styles.bar} />
          <span className={styles.name} data-labels={labels}>
            {step}
          </span>
        </li>
      ))}
    </ol>
  )
}
