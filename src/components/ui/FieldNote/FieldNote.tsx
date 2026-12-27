import type { ReactNode } from 'react'
import type { FieldNoteKind } from './FieldNote.variants'
import styles from './FieldNote.module.css'

type FieldNoteProps = {
  id: string
  kind: FieldNoteKind
  children?: ReactNode
}

export function FieldNote({ id, kind, children }: FieldNoteProps) {
  // Pages pass a hint like choices.length === 0 && '…'
  if (!children) return null

  // A span, because InlineTextField sits in a heading
  return (
    <span
      id={id}
      className={styles.note}
      data-kind={kind}
      role={kind === 'error' ? 'alert' : undefined}
    >
      {children}
    </span>
  )
}
