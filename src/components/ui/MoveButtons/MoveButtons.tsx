import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import type { MoveDirection } from './MoveButtons.variants'

type MoveButtonsProps = {
  name: string
  index: number
  count: number
  onMove: (direction: MoveDirection) => void
}

export function MoveButtons({ name, index, count, onMove }: MoveButtonsProps) {
  const upId = useId()
  const downId = useId()
  const moved = useRef<MoveDirection | null>(null)

  // React moves the row of an entry moved down, which takes the focus from its button
  useEffect(() => {
    const direction = moved.current
    if (direction === null) return
    moved.current = null
    const own = document.getElementById(direction === 'up' ? upId : downId)
    const other = document.getElementById(direction === 'up' ? downId : upId)
    const target = own instanceof HTMLButtonElement && !own.disabled ? own : other
    target?.focus({ preventScroll: true })
  }, [index, upId, downId])

  const move = (direction: MoveDirection) => {
    moved.current = direction
    onMove(direction)
    const place = direction === 'up' ? index : index + 2
    document.ariaNotify(`${name} an Stelle ${place} von ${count}`)
  }

  return (
    <>
      <Button
        id={upId}
        variant="ghost"
        size="icon"
        aria-label={`${name} nach oben`}
        disabled={index === 0}
        onClick={() => move('up')}
      >
        <Icon name="caret-up" size="s" />
      </Button>
      <Button
        id={downId}
        variant="ghost"
        size="icon"
        aria-label={`${name} nach unten`}
        disabled={index === count - 1}
        onClick={() => move('down')}
      >
        <Icon name="caret-down" size="s" />
      </Button>
    </>
  )
}
