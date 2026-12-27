import type { AnimationEvent } from 'react'
import type { ScenePace } from '@/components/blocks/HouseScene/HouseScene.variants'
import styles from './Wordmark.module.css'

type WordmarkProps = {
  pace?: ScenePace
  onRisen?: () => void
}

export function Wordmark({ pace = 'full', onRisen }: WordmarkProps) {
  // Fires with reduced motion too, the dots still fade in
  const handleLastDot = (event: AnimationEvent) => {
    if (event.target === event.currentTarget) onRisen?.()
  }

  return (
    <span className={styles.wordmark} data-pace={pace} role="img" aria-label="Häusle">
      <span className={styles.letter}>H</span>
      <span className={`${styles.letter} ${styles.umlaut}`}>
        a
        <span className={styles.dot} />
        <span className={styles.dot} onAnimationEnd={handleLastDot} />
      </span>
      <span className={styles.letter}>u</span>
      <span className={styles.letter}>s</span>
      <span className={styles.letter}>l</span>
      <span className={styles.letter}>e</span>
    </span>
  )
}
