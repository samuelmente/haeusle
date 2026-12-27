import { HouseScene } from '@/components/blocks/HouseScene/HouseScene'
import type {
  HouseSceneVariant,
  ScenePace,
} from '@/components/blocks/HouseScene/HouseScene.variants'
import { Wordmark } from '@/components/blocks/Wordmark/Wordmark'
import styles from './StartScene.module.css'

type StartSceneProps = {
  scene: HouseSceneVariant
  pace: ScenePace
  onRisen?: () => void
}

export function StartScene({ scene, pace, onRisen }: StartSceneProps) {
  return (
    <div className={styles.screen}>
      <div className={styles.scene}>
        <HouseScene variant={scene} pace={pace} />
      </div>
      <h1 className={styles.title}>
        <Wordmark pace={pace} onRisen={onRisen} />
      </h1>
    </div>
  )
}
