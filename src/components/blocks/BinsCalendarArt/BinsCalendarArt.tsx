import { BinShape } from '@/components/blocks/BinShape/BinShape'
import styles from './BinsCalendarArt.module.css'

export function BinsCalendarArt() {
  return (
    <svg className={styles.art} viewBox="0 0 72 58" width="72" height="58" aria-hidden="true">
      <g transform="translate(-7 2) scale(1.5)">
        <BinShape color="grey" />
      </g>
      <g transform="translate(27 2) scale(1.5)">
        <BinShape color="blue" />
      </g>
      <g transform="translate(22 0)">
        <rect className={styles.sheet} width="28" height="30" rx="4" />
        <rect className={styles.top} width="28" height="8" rx="4" />
        <path className={styles.lines} d="M7 15h4M13 15h4M19 15h2M7 21h4M13 21h4" />
      </g>
    </svg>
  )
}
