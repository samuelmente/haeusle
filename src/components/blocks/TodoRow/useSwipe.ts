import { useRef, type PointerEvent, type RefObject } from 'react'

const lockDistance = 10

export type SwipeDirection = 'left' | 'right'

type Swipe = {
  pointerId: number
  startX: number
  startY: number
  axis: 'x' | 'y' | null
  // Read once when the swipe locks. Reading it per move would force a layout each time
  width: number
  direction: SwipeDirection
  armed: boolean
}

// The offset goes straight into --row-offset, so moves do not trigger React renders
export function useSwipe(
  rowRef: RefObject<HTMLElement | null>,
  onSwipe: (direction: SwipeDirection, content: HTMLElement) => void,
) {
  const swipe = useRef<Swipe | null>(null)

  const end = (event: PointerEvent<HTMLElement>, release: boolean) => {
    const current = swipe.current
    if (!current || current.pointerId !== event.pointerId) return
    swipe.current = null
    if (current.axis !== 'x' || !rowRef.current) return
    delete rowRef.current.dataset.swiping
    delete rowRef.current.dataset.armed
    rowRef.current.style.removeProperty('--row-offset')
    if (release && current.armed) onSwipe(current.direction, event.currentTarget)
  }

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'mouse') return
      swipe.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        axis: null,
        width: 0,
        direction: 'right',
        armed: false,
      }
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const current = swipe.current
      if (!current || current.pointerId !== event.pointerId || !rowRef.current) return
      const dx = event.clientX - current.startX
      const dy = event.clientY - current.startY
      if (current.axis === null) {
        if (Math.hypot(dx, dy) < lockDistance) return
        current.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (current.axis === 'x') {
          current.width = rowRef.current.offsetWidth
          event.currentTarget.setPointerCapture(event.pointerId)
          rowRef.current.dataset.swiping = 'true'
        }
      }
      if (current.axis !== 'x') return
      const offset = Math.min(Math.max(dx, -current.width), current.width)
      current.armed = Math.abs(offset) >= current.width / 3
      current.direction = offset < 0 ? 'left' : 'right'
      rowRef.current.style.setProperty('--row-offset', `${offset}px`)
      rowRef.current.dataset.armed = String(current.armed)
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => end(event, true),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => end(event, false),
  }
}
