import type { ReactNode } from 'react'
import { ControlRow } from '@/components/ui/ControlRow/ControlRow'
import styles from './Switch.module.css'

type SwitchProps = {
  label: string
  note: string
  start?: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Switch({ label, note, start, checked, onChange }: SwitchProps) {
  return (
    <ControlRow label={label} note={note} start={start}>
      {({ labelId, noteId }) => (
        <span className={styles.control}>
          {/* The switch attribute only works in Safari, role gives the same semantics everywhere */}
          <input
            type="checkbox"
            role="switch"
            className={styles.input}
            checked={checked}
            onChange={(event) => onChange(event.target.checked)}
            aria-labelledby={labelId}
            aria-describedby={noteId}
          />
          <span className={styles.track} aria-hidden="true">
            <span className={styles.knob} />
          </span>
        </span>
      )}
    </ControlRow>
  )
}
