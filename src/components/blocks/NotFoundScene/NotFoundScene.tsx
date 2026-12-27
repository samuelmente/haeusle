import { useState, type AnimationEvent } from 'react'
import { Companion } from '@/components/blocks/Companion/Companion'
import {
  companionNames,
  type CompanionAnimal,
} from '@/components/blocks/Companion/Companion.variants'
import { Button } from '@/components/ui/Button/Button'
import styles from './NotFoundScene.module.css'

type NotFoundSceneProps = { companion: CompanionAnimal } & (
  | { reason: 'missing'; path: string }
  | { reason: 'off' }
)

type Step = 'peek' | 'climb' | 'shrug'

export function NotFoundScene(props: NotFoundSceneProps) {
  const { companion } = props
  const [step, setStep] = useState<Step>('peek')

  // animationend from inside the figure bubbles up here too
  function handleAnimationEnd(event: AnimationEvent<HTMLButtonElement>) {
    if (event.target !== event.currentTarget) return
    setStep(step === 'peek' ? 'climb' : 'shrug')
  }

  return (
    <div className={styles.scene}>
      <button
        type="button"
        className={styles.companion}
        data-step={step}
        aria-label={`${companionNames[companion]} noch einmal klettern lassen`}
        onClick={() => setStep('peek')}
        onAnimationEnd={handleAnimationEnd}
      >
        <Companion companion={companion} pose={step} />
      </button>
      <section className={styles.card}>
        {props.reason === 'missing' ? (
          <>
            <h2 className={styles.title}>Diese Seite gibt es nicht</h2>
            <p className={styles.text}>Vielleicht ist der Link alt oder die Adresse vertippt.</p>
            <p className={styles.path}>{props.path}</p>
            <div className={styles.actions}>
              <Button to="/" variant="primary">
                Zur Übersicht
              </Button>
              <Button to="/todos">Zu den Todos</Button>
            </div>
          </>
        ) : (
          <>
            <h2 className={styles.title}>Ihr nutzt diesen Bereich gerade nicht</h2>
            <p className={styles.text}>
              Ihr habt den Bereich in den Einstellungen abgeschaltet. Eure Einträge sind noch da und
              kommen zurück, sobald ihr ihn wieder einschaltet.
            </p>
            <div className={styles.actions}>
              <Button to="/settings" variant="primary">
                Zu den Einstellungen
              </Button>
              <Button to="/">Zur Übersicht</Button>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
