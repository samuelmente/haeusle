import { useId, type ReactNode } from 'react'
import styles from './ControlRow.module.css'

type ControlIds = { labelId: string; noteId: string }

type ControlRowProps = {
  label: string
  note: string
  start?: ReactNode
  children: (ids: ControlIds) => ReactNode
}

// The control names itself by the ids, the whole row still takes the tap
export function ControlRow({ label, note, start, children }: ControlRowProps) {
  const labelId = useId()
  const noteId = useId()

  const text = (
    <span className={styles.text}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <span id={noteId} className={styles.note}>
        {note}
      </span>
    </span>
  )

  return (
    <label className={styles.row}>
      {start === undefined ? (
        text
      ) : (
        <span className={styles.lead}>
          {start}
          {text}
        </span>
      )}
      {children({ labelId, noteId })}
    </label>
  )
}
