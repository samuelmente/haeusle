import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { openPicker } from '@/components/shared/openPicker'
import { Icon } from '@/components/ui/Icon/Icon'
import styles from './DateField.module.css'

type DateFieldProps = {
  label: string
  date: string | null
  onChange: (date: string | null) => void
} & (
  | { variant: 'choice'; suggestion: string; active: boolean }
  | { variant: 'labelled'; suggestion?: never; active?: never }
)

export function DateField({ label, date, onChange, ...field }: DateFieldProps) {
  const labelId = useId()
  // Typed dates wait for the field to be left, a year passes through 0002, 0020 and 0202
  const [typed, setTyped] = useState<string | null | undefined>(undefined)
  const typing = useRef(false)
  const saved = field.variant === 'choice' ? (date ?? field.suggestion) : date
  const shown = typed === undefined ? saved : typed

  const commit = () => {
    typing.current = false
    if (typed === undefined) return
    setTyped(undefined)
    if (typed !== date) onChange(typed)
  }

  return (
    <span
      className={styles.field}
      data-variant={field.variant}
      data-empty={typed === undefined ? date === null : typed === null}
      data-active={
        field.variant === 'choice' && (typed === undefined ? field.active : typed !== null)
      }
    >
      <Icon name="calendar" />
      {field.variant === 'labelled' && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
      <span className={styles.text}>
        {shown === null
          ? 'Ohne Datum'
          : format(
              parseISO(shown),
              field.variant === 'choice' ? 'EEEE, d. MMMM yyyy' : 'EEE, d. MMM yyyy',
              { locale: de },
            )}
      </span>
      <input
        type="date"
        className={styles.input}
        value={shown ?? ''}
        aria-label={field.variant === 'choice' ? label : undefined}
        aria-labelledby={field.variant === 'labelled' ? labelId : undefined}
        aria-description={
          field.variant === 'choice' && typed === undefined && date === null
            ? 'Vorschlag, nicht gewählt'
            : undefined
        }
        onClick={(event) => {
          typing.current = false
          openPicker(event)
        }}
        onChange={(event) => {
          // A half-cleared date by keyboard is empty too, only the picker's clear button empties it
          if (event.target.validity.badInput) return
          const value = event.target.value === '' ? null : event.target.value
          if (typing.current) setTyped(value)
          else onChange(value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Tab') return
          if (event.key === 'Escape') {
            typing.current = false
            setTyped(undefined)
          } else if (event.key === 'Enter') {
            // Saved before Enter submits the form around the field
            flushSync(commit)
          } else {
            typing.current = true
          }
        }}
        onBlur={commit}
      />
    </span>
  )
}
