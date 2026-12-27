import type { NoticeDotPlacement, NoticeDotSize } from './NoticeDot.variants'
import styles from './NoticeDot.module.css'

type NoticeDotProps = {
  label: string
  size: NoticeDotSize
  placement: NoticeDotPlacement
}

export function NoticeDot({ label, size, placement }: NoticeDotProps) {
  return (
    <span
      role="img"
      aria-label={label}
      className={styles.dot}
      data-size={size}
      data-placement={placement}
    />
  )
}
