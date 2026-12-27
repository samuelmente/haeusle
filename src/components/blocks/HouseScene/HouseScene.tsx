import type { HouseSceneVariant, ScenePace } from './HouseScene.variants'
import day from './scenes/day.svg?raw'
import night from './scenes/night.svg?raw'
import winter from './scenes/winter.svg?raw'
import styles from './HouseScene.module.css'

type HouseSceneProps = {
  variant: HouseSceneVariant
  pace?: ScenePace
}

// Safe as markup only because the SVG files are our own
export function HouseScene({ variant, pace = 'full' }: HouseSceneProps) {
  return (
    <div className={styles.scene} data-variant={variant} data-pace={pace} aria-hidden="true">
      {variant !== 'winter' && (
        <div className={styles.layer} dangerouslySetInnerHTML={{ __html: day }} />
      )}
      {variant === 'night' && (
        <div
          className={styles.layer}
          data-layer="night"
          dangerouslySetInnerHTML={{ __html: night }}
        />
      )}
      {variant === 'winter' && (
        <div className={styles.layer} dangerouslySetInnerHTML={{ __html: winter }} />
      )}
    </div>
  )
}
