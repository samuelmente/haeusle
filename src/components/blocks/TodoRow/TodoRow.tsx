import { useRef, useState, type ComponentProps } from 'react'
import { flushSync } from 'react-dom'
import { ClaimTape, type TodoClaim } from '@/components/blocks/ClaimTape/ClaimTape'
import type { ClaimTapeEntrance } from '@/components/blocks/ClaimTape/ClaimTape.variants'
import { type Person, PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { RescheduleDialog } from '@/components/blocks/RescheduleDialog/RescheduleDialog'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import type { CheckboxEdge } from '@/components/ui/Checkbox/Checkbox.variants'
import { Icon } from '@/components/ui/Icon/Icon'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { PriorityMark } from '@/components/ui/PriorityMark/PriorityMark'
import { RowText } from '@/components/ui/RowText/RowText'
import { afterAnimations } from '@/components/shared/afterAnimations'
import { type RescheduleQuestion, useAskingCheck } from '@/components/shared/useAskingCheck'
import type { OnSettling } from '@/components/shared/useHeldCheck'
import type { Priority } from '@/components/ui/PriorityMark/PriorityMark.variants'
import type { DueLabel } from '@/lib/todos/dueLabel'
import type { TodoRowSize } from './TodoRow.variants'
import { useSwipe } from './useSwipe'
import styles from './TodoRow.module.css'

type TodoRowProps = {
  title: string
  completed: boolean
  priority: Priority
  noisy: boolean
  due: DueLabel | null
  place: readonly string[]
  person: Person | null
  claim: TodoClaim | null
  // Held by the page: the row remounts when it moves to another group
  claimEntrance?: ClaimTapeEntrance
  onClaimStuck?: () => void
  onCompletedChange: (completed: boolean) => void
  onClaimedChange: (claimed: boolean) => void
  // Deleted already, the page still holds its place until the row is closed
  deleted: boolean
  onDelete: () => void
  onSettling: OnSettling
  reschedule: RescheduleQuestion | null
  to: string
  state?: ComponentProps<typeof RowText>['state']
  size?: TodoRowSize
  edge?: CheckboxEdge
}

type Taping = { claim: TodoClaim | null; step: 'slide' | 'stick' | 'peel' }

export function TodoRow({
  title,
  completed,
  priority,
  noisy,
  due,
  place,
  person,
  claim,
  claimEntrance = 'none',
  onClaimStuck,
  onCompletedChange,
  onClaimedChange,
  deleted,
  onDelete,
  onSettling,
  reschedule,
  to,
  state,
  size = 'regular',
  edge = 'inset',
}: TodoRowProps) {
  const row = useRef<HTMLLIElement>(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [closing, setClosing] = useState(false)
  // The claim is saved with the swipe, the row slides back and moves its tape afterwards
  const [taping, setTaping] = useState<Taping | null>(null)
  const removing = closing || deleted
  const shownTape = taping ?? { claim, step: null }
  const claimedByMe = shownTape.claim?.by === 'self'
  const stick = shownTape.step === 'stick' || claimEntrance === 'stick'
  const peel = shownTape.step === 'peel'
  const {
    checked: shownCompleted,
    check,
    dialog,
  } = useAskingCheck(row, completed, onCompletedChange, reschedule, onSettling)

  const swipeHandlers = useSwipe(row, (direction, content) => {
    if (direction === 'left') {
      setConfirmingDelete(true)
      return
    }
    if (taping) return
    flushSync(() => setTaping({ claim, step: 'slide' }))
    // getAnimations() also starts the transition that the release just triggered
    const settled = afterAnimations(content).then(() => {
      flushSync(() =>
        setTaping(claimedByMe ? { claim, step: 'peel' } : { claim: { by: 'self' }, step: 'stick' }),
      )
      return afterAnimations(row.current, { subtree: true })
    })
    onSettling(settled)
    onClaimedChange(!claimedByMe)
    void settled.then(() => setTaping(null))
  })

  return (
    <li
      ref={row}
      className={styles.row}
      data-completed={shownCompleted}
      data-size={size}
      data-edge={edge}
      data-removing={removing}
      // Without it, a second swipe during the slide deletes the todo twice
      inert={removing}
    >
      <div className={styles.action} data-direction="right" aria-hidden="true">
        {claimedByMe ? 'Zurücknehmen' : 'Heute dran'}
      </div>
      <div className={styles.action} data-direction="left" aria-hidden="true">
        Löschen
      </div>
      <div className={styles.content} {...swipeHandlers}>
        <Checkbox checked={shownCompleted} onChange={check} label={title} edge={edge} />
        <div className={styles.text}>
          {shownTape.claim && (
            <div
              className={styles.claim}
              data-entrance={stick ? 'stick' : 'none'}
              data-exit={peel ? 'peel' : 'none'}
            >
              <div className={styles.claimInner}>
                <ClaimTape
                  claim={shownTape.claim}
                  entrance={stick ? 'stick' : 'none'}
                  exit={peel ? 'peel' : 'none'}
                  onStuck={onClaimStuck}
                />
              </div>
            </div>
          )}
          <RowText
            title={title}
            to={to}
            state={state}
            done={shownCompleted}
            details={[
              due === null ? null : (
                <Emphasis key="due" tone={due.urgent ? 'urgent' : null}>
                  {due.label}
                </Emphasis>
              ),
              ...place.map((part, index) => <span key={`place-${index}`}>{part}</span>),
            ]}
          />
        </div>
        {noisy && (
          <span className={styles.noisy} role="img" aria-label="Laut">
            <Icon name="headphones" size="s" />
          </span>
        )}
        <PriorityMark priority={priority} />
        <PersonAvatar person={person} />
      </div>
      {/* Outside the content, or taps inside the dialog would start a swipe */}
      <ConfirmDialog
        open={confirmingDelete}
        message={`„${title}“ löschen?`}
        confirmLabel="Löschen"
        onConfirm={() => {
          const node = row.current
          node?.style.setProperty('--row-height', `${node.offsetHeight}px`)
          flushSync(() => {
            setConfirmingDelete(false)
            setClosing(true)
          })
          const settled = afterAnimations(node, { subtree: true })
          onSettling(settled)
          onDelete()
          // Still there when the device could not keep the delete, then the row opens again
          void settled.then(() => setClosing(false))
        }}
        onCancel={() => setConfirmingDelete(false)}
      />
      {dialog && <RescheduleDialog {...dialog} />}
    </li>
  )
}
