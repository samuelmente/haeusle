import type { BinColor } from '@/lib/bins/drawn'
import styles from './BinShape.module.css'

type BinShapeProps = {
  color: BinColor
}

export function BinShape({ color }: BinShapeProps) {
  return (
    // Must match the viewBox in BinColorChoice
    <g className={styles.shape} data-color={color}>
      <polygon className={styles.body} points="9,14 25,14 23,34 11,34" />
      <polygon className={styles.side} points="17,14 25,14 23,34 17,34" />
      <polygon className={styles.lid} points="8,11 26,11 26,14 8,14" />
      <rect className={styles.lid} x="14" y="9" width="6" height="2" />
      <polygon
        className={styles.wheel}
        points="24.5,35 23.3,37.1 20.7,37.1 19.5,35 20.7,32.9 23.3,32.9"
      />
    </g>
  )
}
