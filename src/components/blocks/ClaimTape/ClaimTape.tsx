import { useState } from 'react'
import { type Person, PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import type { ClaimTapeEntrance, ClaimTapeExit } from './ClaimTape.variants'
import styles from './ClaimTape.module.css'

export type TodoClaim = { by: 'self' } | { by: 'other'; person: Person }

type ClaimTapeProps = {
  claim: TodoClaim
  entrance?: ClaimTapeEntrance
  exit?: ClaimTapeExit
  onStuck?: () => void
  onPeeled?: () => void
}

export function ClaimTape({
  claim,
  entrance = 'none',
  exit = 'none',
  onStuck,
  onPeeled,
}: ClaimTapeProps) {
  const [previous, setPrevious] = useState(claim)
  const [covered, setCovered] = useState<TodoClaim | null>(null)
  if (claim.by !== previous.by) {
    setPrevious(claim)
    setCovered(entrance === 'stick' ? previous : null)
  }

  return (
    <span className={styles.claimTape}>
      {covered && (
        <span className={styles.covered} aria-hidden="true" onAnimationEnd={() => setCovered(null)}>
          <Strip claim={covered} />
        </span>
      )}
      {/* A new key per claim restarts the animation */}
      <span
        key={claim.by}
        className={styles.tape}
        data-entrance={entrance}
        data-exit={exit}
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget) return
          if (exit === 'peel') {
            onPeeled?.()
            return
          }
          // Three animations run. The tape is stuck once the last one ends
          const running = event.currentTarget
            .getAnimations()
            .some((animation) => animation.playState === 'running')
          if (entrance === 'stick' && !running) onStuck?.()
        }}
      >
        <span className={styles.stuck}>
          <Strip claim={claim} />
        </span>
        {(entrance === 'stick' || exit === 'peel') && (
          <span className={styles.lifted} aria-hidden="true">
            <Strip claim={claim} />
          </span>
        )}
      </span>
    </span>
  )
}

function Strip({ claim }: { claim: TodoClaim }) {
  return (
    <span className={styles.strip}>
      {claim.by === 'self' ? (
        'Heute dran'
      ) : (
        <>
          Bin dran
          <PersonAvatar person={claim.person} size="small" />
        </>
      )}
    </span>
  )
}
