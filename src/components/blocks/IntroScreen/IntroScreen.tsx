import type {
  HouseSceneVariant,
  ScenePace,
} from '@/components/blocks/HouseScene/HouseScene.variants'
import { StartScene } from '@/components/blocks/StartScene/StartScene'
import styles from './IntroScreen.module.css'

type IntroScreenProps = {
  scene: HouseSceneVariant
  pace: ScenePace
  onDismiss: () => void
}

// Closing before React removes the dialog gives the focus back to the page
function showWhileMounted(dialog: HTMLDialogElement) {
  dialog.showModal()
  return () => dialog.close()
}

export function IntroScreen({ scene, pace, onDismiss }: IntroScreenProps) {
  return (
    <dialog
      ref={showWhileMounted}
      className={styles.intro}
      aria-label="Häusle"
      onCancel={(event) => {
        event.preventDefault()
        onDismiss()
      }}
    >
      <StartScene scene={scene} pace={pace} />
      <button
        type="button"
        className={styles.open}
        aria-label="Häusle öffnen"
        onClick={onDismiss}
      />
    </dialog>
  )
}
