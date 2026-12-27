import { useState } from 'react'
import { openPicker } from '@/components/shared/openPicker'
import { ControlRow } from '@/components/ui/ControlRow/ControlRow'
import { Icon } from '@/components/ui/Icon/Icon'
import styles from './TimeField.module.css'

type TimeFieldProps = {
  label: string
  note: string
  value: string
  onChange: (value: string) => void
}

export function TimeField({ label, note, value, onChange }: TimeFieldProps) {
  // Typing passes through times like 07:03 on the way to 07:30, so it is saved when the field is left
  const [typed, setTyped] = useState<string | null>(null)
  const shown = typed ?? value

  const commit = () => {
    if (typed === null) return
    setTyped(null)
    if (typed !== value) onChange(typed)
  }

  return (
    <ControlRow label={label} note={note}>
      {({ labelId, noteId }) => (
        <span className={styles.field}>
          <span className={styles.time}>{shown}</span>
          <Icon name="clock" />
          <input
            type="time"
            step={15 * 60}
            className={styles.input}
            value={shown}
            aria-labelledby={labelId}
            aria-describedby={noteId}
            onClick={openPicker}
            // A half-cleared time is empty, the saved one stays
            onChange={(event) => setTyped(event.target.value === '' ? null : event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setTyped(null)
              if (event.key === 'Enter') commit()
            }}
            onBlur={commit}
          />
        </span>
      )}
    </ControlRow>
  )
}
