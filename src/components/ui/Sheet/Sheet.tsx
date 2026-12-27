import { useEffect, useId, useImperativeHandle, useRef, type ReactNode, type Ref } from 'react'
import { flushSync } from 'react-dom'
import styles from './Sheet.module.css'

export type SheetHandle = {
  // Inside the tap handler, or the iPhone shows no keyboard for a field focused right after
  open: () => void
  close: () => void
}

export type SheetOpenHandle = Pick<SheetHandle, 'open'>

type SheetProps = {
  ref: Ref<SheetHandle>
  title: string
  // Resets on open, not on close, or the content would change while the sheet slides out
  onOpen?: () => void
  children: ReactNode
}

// Safari's keyboard covers the bottom of the page without resizing the layout
function followKeyboard(sheet: HTMLElement): () => void {
  const viewport = window.visualViewport!
  const update = () => {
    const covered = window.innerHeight - viewport.height - viewport.offsetTop
    sheet.style.setProperty('--sheet-keyboard', `${Math.max(0, Math.round(covered))}px`)
  }
  update()
  viewport.addEventListener('resize', update)
  viewport.addEventListener('scroll', update)
  return () => {
    viewport.removeEventListener('resize', update)
    viewport.removeEventListener('scroll', update)
  }
}

export function Sheet({ ref, title, onOpen, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stopFollowingKeyboard = useRef<(() => void) | null>(null)
  const titleId = useId()

  const stopFollowing = () => {
    stopFollowingKeyboard.current?.()
    stopFollowingKeyboard.current = null
  }

  // Leaving the page with the sheet open fires no close event
  useEffect(() => stopFollowing, [])

  useImperativeHandle(ref, () => ({
    open: () => {
      const sheet = dialog.current
      if (!sheet) return
      if (onOpen) flushSync(onOpen)
      sheet.showModal()
      stopFollowingKeyboard.current = followKeyboard(sheet)
      sheet
        .querySelector<HTMLInputElement>('input:not([type=checkbox])')
        ?.focus({ preventScroll: true })
    },
    close: () => dialog.current?.close(),
  }))

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby={titleId}
      closedby="any"
      onClose={stopFollowing}
    >
      <div className={styles.body}>
        <span className={styles.handle} aria-hidden="true" />
        {/* showModal focuses the first focusable, and Safari shows a button focused that way */}
        <h2 id={titleId} className={styles.title} tabIndex={-1}>
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
