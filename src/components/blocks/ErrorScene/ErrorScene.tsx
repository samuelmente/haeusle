import { useState, type AnimationEvent } from 'react'
import { Companion } from '@/components/blocks/Companion/Companion'
import {
  companionNames,
  type CompanionAnimal,
} from '@/components/blocks/Companion/Companion.variants'
import styles from './ErrorScene.module.css'

type ErrorSceneProps = {
  companion: CompanionAnimal
}

export function ErrorScene({ companion }: ErrorSceneProps) {
  const [arrived, setArrived] = useState(false)
  const [waving, setWaving] = useState(false)
  const step = waving ? 'wave' : arrived ? 'search' : 'walk'

  // animationend from inside the figure bubbles up here too
  function handleAnimationEnd(event: AnimationEvent<HTMLButtonElement>) {
    if (event.target !== event.currentTarget) return
    if (arrived) setWaving(false)
    else setArrived(true)
  }

  return (
    <div className={styles.scene} data-step={step}>
      <div className={styles.floor} />
      <svg className={styles.dark} aria-hidden="true">
        <Room />
      </svg>
      <svg className={styles.lit} aria-hidden="true">
        <Room />
      </svg>
      <button
        type="button"
        className={styles.companion}
        aria-label={`${companionNames[companion]} winken lassen`}
        onClick={() => {
          if (arrived) setWaving(true)
        }}
        onAnimationEnd={handleAnimationEnd}
      >
        <Companion companion={companion} pose={step} holding="lamp" />
      </button>
    </div>
  )
}

function Room() {
  return (
    <>
      <rect className={styles.socket} x="273" y="131" width="26" height="26" rx="5" />
      <circle className={styles.hole} cx="282" cy="144" r="2" />
      <circle className={styles.hole} cx="290" cy="144" r="2" />
      <path className={styles.cable} d="M252 178 C266 183 280 183 294 179" />
      <g transform="translate(300 178) rotate(-28)">
        <rect className={styles.device} x="-6" y="-6" width="12" height="10" rx="2.5" />
        <path className={styles.prongs} d="M-2.6 -6 V-11 M2.6 -6 V-11" />
      </g>
      <rect className={styles.device} x="208" y="166" width="44" height="16" rx="4" />
      <path className={styles.antenna} d="M244 166 L248 150" />
      <circle className={styles.led} cx="217" cy="174" r="1.8" />
      <circle className={styles.led} cx="224" cy="174" r="1.8" />
      <circle className={styles.led} cx="231" cy="174" r="1.8" />
    </>
  )
}
