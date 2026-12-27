import type { HouseSceneVariant } from '@/components/blocks/HouseScene/HouseScene.variants'
import { StartScene } from '@/components/blocks/StartScene/StartScene'

type LoadingScreenProps = {
  scene: HouseSceneVariant
  onFinished: () => void
}

export function LoadingScreen({ scene, onFinished }: LoadingScreenProps) {
  return (
    <div role="status" aria-label="Häusle lädt">
      <StartScene scene={scene} pace="short" onRisen={onFinished} />
    </div>
  )
}
