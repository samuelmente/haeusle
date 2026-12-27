import type { DoneStickerEntrance } from './DoneSticker.variants'
import styles from './DoneSticker.module.css'

type DoneStickerProps = {
  year: number | null
  entrance?: DoneStickerEntrance
  onLanded?: () => void
}

export function DoneSticker({ year, entrance = 'none', onLanded }: DoneStickerProps) {
  return (
    <div
      className={styles.sticker}
      data-tone="honey"
      data-entrance={entrance}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onLanded?.()
      }}
    >
      <span className={styles.label}>Fertig</span>
      {year !== null && <span className={styles.year}>{year}</span>}
    </div>
  )
}
