import {
  use,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type RefObject,
} from 'react'
import { flushSync } from 'react-dom'
import { Companion } from '@/components/blocks/Companion/Companion'
import type {
  CompanionAnimal,
  CompanionPose,
} from '@/components/blocks/Companion/Companion.variants'
import { afterAnimations } from '@/components/shared/afterAnimations'
import { IntroOpen } from '@/components/shared/introOpen'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { statusTone } from '@/lib/projects/status'
import type { BriefView } from '@/lib/brief/view'
import styles from './BriefSheet.module.css'

type BriefSheetProps = {
  brief: BriefView<DuotoneIconName>
  companion: CompanionAnimal
  waiting: boolean
  back: string
  onClose: () => void
  onLater: () => void
  thanked: boolean
  onThank: () => void
}

const LAST_STEP = 6

// Sheet up, figure walks in, sets the letter down, the flap opens, the rows slide in, the figure peeks
const arrival = [
  [200, 1],
  [280, 2],
  [840, 3],
  [960, 4],
  [1020, 5],
  [1260, LAST_STEP],
] as const

const poses: Record<number, CompanionPose> = { 0: 'walk', 1: 'walk', 2: 'walk', 6: 'peek' }

type Exit = 'none' | 'close' | 'later'

// The gable pops out of the button, flies to the figure, and the figure waves
type Flight = 'none' | 'pop' | 'fly' | 'wave' | 'rest'

const flightSteps: Partial<Record<Flight, { to: Flight; ms: number }>> = {
  pop: { to: 'fly', ms: 140 },
  fly: { to: 'wave', ms: 460 },
  wave: { to: 'rest', ms: 900 },
}

function outside(event: MouseEvent, box: DOMRect): boolean {
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  )
}

export function BriefSheet({
  brief,
  companion,
  waiting,
  back,
  onClose,
  onLater,
  thanked,
  onThank,
}: BriefSheetProps) {
  const [reopened, setReopened] = useState(false)
  const [closing, setClosing] = useState(false)
  const row = useRef<HTMLDivElement>(null)
  const seat = useRef<HTMLButtonElement>(null)
  const open = !waiting || reopened

  return (
    <>
      {open && (
        <BriefDialog
          brief={brief}
          companion={companion}
          seat={seat}
          onClosing={async () => {
            flushSync(() => setClosing(true))
            await afterAnimations(row.current?.firstElementChild ?? null)
          }}
          onClose={onClose}
          onLater={onLater}
          thanked={thanked}
          onThank={onThank}
          onGone={() => setReopened(false)}
        />
      )}
      {!brief.onlyThanks && (
        <div ref={row} className={styles.seatRow} data-open={!closing}>
          <div className={styles.seatInner}>
            <button
              ref={seat}
              type="button"
              className={styles.seat}
              aria-label={`${brief.waiting} öffnen`}
              disabled={open}
              onClick={() => setReopened(true)}
            >
              <span className={styles.seatFigure} data-seated={!open}>
                <Companion companion={companion} pose="sit" />
              </span>
              <span className={styles.seatLetter} data-seated={!open}>
                <Letter folds={false} />
              </span>
              <span className={styles.seatText}>
                <span className={styles.seatTitle}>{brief.waiting}</span>
                <span className={styles.detail}>{back}</span>
              </span>
            </button>
          </div>
        </div>
      )}
    </>
  )
}

type BriefDialogProps = {
  brief: BriefView<DuotoneIconName>
  companion: CompanionAnimal
  seat: RefObject<HTMLButtonElement | null>
  onClosing: () => Promise<void>
  onClose: () => void
  onLater: () => void
  onGone: () => void
  thanked: boolean
  onThank: () => void
}

function BriefDialog({
  brief,
  companion,
  seat,
  onClosing,
  onClose,
  onLater,
  onGone,
  thanked,
  onThank,
}: BriefDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const [step, setStep] = useState(0)
  const [exit, setExit] = useState<Exit>('none')
  const [hop, setHop] = useState<CSSProperties>({})
  const [flight, setFlight] = useState<Flight>('none')
  const [launch, setLaunch] = useState<CSSProperties>({})

  useEffect(() => {
    const next = flightSteps[flight]
    if (next === undefined) return
    const timer = window.setTimeout(() => setFlight(next.to), next.ms)
    return () => window.clearTimeout(timer)
  }, [flight])

  const introOpen = use(IntroOpen)
  useEffect(() => {
    if (introOpen) return
    dialog.current?.showModal()
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timers = (calm ? [[60, LAST_STEP] as const] : arrival).map(([ms, next]) =>
      window.setTimeout(() => setStep((current) => Math.max(current, next)), ms),
    )
    return () => timers.forEach(window.clearTimeout)
  }, [introOpen])

  const exitDone = () => afterAnimations(frame.current, { subtree: false })

  const leave = async () => {
    flushSync(() => setExit('close'))
    await Promise.all([exitDone(), onClosing(), ...parts().map((part) => afterAnimations(part))])
    onClose()
  }

  const later = async () => {
    seat.current?.scrollIntoView({ block: 'nearest' })
    flushSync(() => {
      setHop(seatCenters(seat.current, frame.current))
      setExit('later')
    })
    await Promise.all(parts().map((part) => afterAnimations(part)))
    onLater()
    onGone()
  }

  const thank = (button: HTMLElement) => {
    const [x, y] = centerIn(button, frame.current)
    setLaunch({ '--launch-x': `${x}px`, '--launch-y': `${y}px` } as CSSProperties)
    setFlight('pop')
    onThank()
  }

  const parts = () => [
    frame.current?.querySelector(`.${styles.surface}`) ?? null,
    frame.current?.querySelector(`.${styles.figure}`) ?? null,
    frame.current?.querySelector(`.${styles.letter}`) ?? null,
  ]

  const pose: CompanionPose =
    exit === 'later'
      ? 'sit'
      : exit === 'close' || (flight === 'wave' && step === LAST_STEP)
        ? 'wave'
        : (poses[step] ?? 'stand')

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby={titleId}
      data-step={step}
      data-exit={exit}
      data-only-thanks={brief.onlyThanks}
      data-flight={flight}
      onCancel={(event) => {
        event.preventDefault()
        void leave()
      }}
      onClick={(event) => {
        const box = frame.current?.getBoundingClientRect()
        if (box && outside(event, box)) setStep(LAST_STEP)
      }}
    >
      <div ref={frame} className={styles.frame} style={hop}>
        <div className={styles.figure}>
          <Companion companion={companion} pose={pose} />
        </div>
        <span className={styles.letter}>
          <Letter />
        </span>
        <span className={styles.flight} style={launch}>
          <span className={styles.flightGable} />
        </span>

        <div className={styles.surface}>
          {/* First in the dialog, so showModal focuses the title before the close button */}
          <header className={styles.header}>
            <div className={styles.heading}>
              <span className={styles.since}>{brief.since}</span>
              <h1 id={titleId} className={styles.title} tabIndex={-1}>
                {brief.title}
              </h1>
            </div>
            {!brief.onlyThanks && (
              <Button size="icon" aria-label="Schließen" onClick={() => void leave()}>
                <Icon name="x" />
              </Button>
            )}
          </header>

          {brief.thanks !== null && (
            <p className={styles.thanks}>
              <span className={styles.gable} />
              {brief.thanks}
            </p>
          )}

          {!brief.onlyThanks && (
            <div className={styles.groups}>
              {brief.groups.map((group, index) => (
                <section
                  key={group.heading}
                  className={styles.group}
                  style={{ '--group-index': index } as CSSProperties}
                >
                  <h2 className={styles.groupHeading}>{group.heading}</h2>
                  {group.kind === 'shopping' ? (
                    <details className={styles.shopping}>
                      <summary className={styles.summary}>
                        <Icon name="check" />
                        <span className={styles.summaryText}>
                          <span>{group.summary}</span>
                          <span className={styles.detail}>{group.detail}</span>
                        </span>
                        <span className={styles.caret}>
                          <Icon name="caret-right" />
                        </span>
                      </summary>
                      <ul className={styles.items}>
                        {group.items.map((item) => (
                          <li key={item.title} className={styles.item}>
                            <span>{item.title}</span>
                            <span className={styles.detail}>{item.step}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : group.kind === 'projects' ? (
                    <ul className={styles.lines}>
                      {group.projects.map(({ line, icon }) => (
                        <li key={line} className={styles.project}>
                          <IconTile icon={icon} tone={statusTone('done')} />
                          {line}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className={styles.lines}>
                      {group.lines.map((line) => (
                        <li key={line} className={styles.line}>
                          <Icon name="check" />
                          {line}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          )}

          <footer className={styles.footer}>
            {brief.onlyThanks ? (
              <Button onClick={() => void leave()}>Schließen</Button>
            ) : (
              <>
                <Button onClick={() => void later()}>Später</Button>
                <Button
                  variant={thanked ? 'done' : 'primary'}
                  disabled={thanked}
                  onClick={(event) => thank(event.currentTarget)}
                >
                  {thanked && <Icon name="check" size="s" />}
                  {thanked ? 'Danke ist unterwegs' : 'Danke sagen'}
                </Button>
              </>
            )}
          </footer>
        </div>
      </div>
    </dialog>
  )
}

function seatCenters(seat: HTMLElement | null, frame: HTMLElement | null): CSSProperties {
  const [figureX, figureY] = centerIn(seat?.querySelector(`.${styles.seatFigure}`), frame)
  const [letterX, letterY] = centerIn(seat?.querySelector(`.${styles.seatLetter}`), frame)
  return {
    '--seat-figure-x': `${figureX}px`,
    '--seat-figure-y': `${figureY}px`,
    '--seat-letter-x': `${letterX}px`,
    '--seat-letter-y': `${letterY}px`,
  } as CSSProperties
}

function centerIn(element: Element | null | undefined, frame: HTMLElement | null) {
  const box = element?.getBoundingClientRect()
  const origin = frame?.getBoundingClientRect()
  return box && origin
    ? [box.left + box.width / 2 - origin.left, box.top + box.height / 2 - origin.top]
    : [0, 0]
}

function Letter({ folds = true }: { folds?: boolean }) {
  return (
    <svg className={styles.letterArt} viewBox="0 0 44 32" aria-hidden="true">
      <rect className={styles.paper} x="2" y="2" width="40" height="28" rx="3" />
      {folds && <path className={styles.fold} d="M3 29 L18 16 M41 29 L26 16" />}
      <path className={styles.flap} d="M3 4 L22 18 L41 4 Z" />
      <path className={styles.seal} d="M22 11 L28 16 V22 H16 V16 Z" />
    </svg>
  )
}
