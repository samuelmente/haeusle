import { useLayoutEffect, useRef } from 'react'

export function useFocusOnChange(key: string) {
  const target = useRef<HTMLElement>(null)
  const shownKey = useRef(key)

  // Layout effect: a passive one waits for the view transition and takes the focus from a field typed into meanwhile
  useLayoutEffect(() => {
    if (shownKey.current === key) return
    shownKey.current = key
    target.current?.focus({ preventScroll: true })
  }, [key])

  return target
}
