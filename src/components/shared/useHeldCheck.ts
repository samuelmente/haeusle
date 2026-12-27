import { useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { afterAnimations } from './afterAnimations'

// The page keeps the row in its place until settled. A view transition during its animations shifts it in Safari
export type OnSettling = (settled: Promise<void>) => void

export function useHeldCheck(
  rowRef: RefObject<HTMLElement | null>,
  checked: boolean,
  onChange: (checked: boolean) => void,
  onSettling: OnSettling,
): { checked: boolean; check: (checked: boolean, report?: () => void) => void } {
  // The change reaches the row a moment after the tap, the animations start with it
  const [held, setHeld] = useState<boolean | null>(null)

  return {
    checked: held ?? checked,
    check: (next, report) => {
      if (held !== null) return
      flushSync(() => setHeld(next))
      const settled = afterAnimations(rowRef.current, { subtree: true })
      onSettling(settled)
      if (report) report()
      else onChange(next)
      void settled.then(() => setHeld(null))
    },
  }
}
