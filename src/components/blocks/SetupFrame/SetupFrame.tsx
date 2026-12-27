import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { StepBar } from '@/components/ui/StepBar/StepBar'
import { backLabel } from '@/lib/backLabel'
import styles from './SetupFrame.module.css'

type SetupFrameProps = {
  // A step on its own, like this device on a later one, shows no count
  progress: { steps: readonly string[]; current: number } | null
  back: string | null
  title: string
  lead: string
  nextLabel: string
  onNext: () => void
  onSkip: () => void
  children: ReactNode
}

export function SetupFrame({
  progress,
  back,
  title,
  lead,
  nextLabel,
  onNext,
  onSkip,
  children,
}: SetupFrameProps) {
  return (
    <div className={styles.frame}>
      <main className={styles.main}>
        <div className={styles.head}>
          {progress !== null && (
            <>
              <div className={styles.top}>
                {back !== null && (
                  <Button to={back} size="icon" aria-label={backLabel(back)}>
                    <Icon name="caret-left" />
                  </Button>
                )}
                <p className={styles.count}>
                  Schritt {progress.current + 1} von {progress.steps.length}
                </p>
              </div>
              <StepBar
                label="Einrichtung"
                steps={progress.steps}
                current={progress.current}
                labels="hidden"
              />
            </>
          )}
          <PageHeader title={title} note={lead} />
        </div>
        {children}
      </main>
      <footer className={styles.footer}>
        <div className={styles.actions}>
          <Button variant="ghost" onClick={onSkip}>
            Überspringen
          </Button>
          <Button variant="primary" onClick={onNext}>
            {nextLabel}
          </Button>
        </div>
      </footer>
    </div>
  )
}

type SetupSubpageProps = { title: string; back: string; children: ReactNode }

// Without the app shell a page inside a step brings its own back button
export function SetupSubpage({ title, back, children }: SetupSubpageProps) {
  return (
    <main className={styles.main}>
      <div className={styles.subTop}>
        <Button to={back} size="icon" aria-label={backLabel(back)}>
          <Icon name="caret-left" />
        </Button>
        <p className={styles.subTitle}>{title}</p>
      </div>
      {children}
    </main>
  )
}
