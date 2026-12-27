import { useId, useState } from 'react'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Icon } from '@/components/ui/Icon/Icon'
import styles from './PasswordField.module.css'

type PasswordFieldProps = {
  label: string
  name: string
  autoComplete: 'current-password' | 'new-password'
  invalid?: boolean
  error?: string
  autoFocus?: boolean
} & ({ minLength: number; hint?: undefined } | { minLength?: undefined; hint?: string })

export function PasswordField({
  label,
  name,
  autoComplete,
  minLength,
  invalid = false,
  error,
  hint,
  autoFocus,
}: PasswordFieldProps) {
  const id = useId()
  const errorId = useId()
  const noteId = useId()
  const [revealed, setRevealed] = useState(false)
  const [length, setLength] = useState(0)
  const marked = invalid || error !== undefined
  const missing = minLength === undefined ? undefined : Math.max(0, minLength - length)
  const note =
    missing === undefined
      ? hint
      : missing === 0
        ? 'Lang genug'
        : `Mindestens ${minLength} Zeichen, noch ${missing}`

  const describedBy = [note === undefined ? '' : noteId, error === undefined ? '' : errorId]
    .join(' ')
    .trim()

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.box} data-invalid={marked}>
        {/* A revealed password is a text field, and iOS would correct it */}
        <input
          id={id}
          className={styles.input}
          type={revealed ? 'text' : 'password'}
          name={name}
          autoComplete={autoComplete}
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={autoFocus}
          aria-invalid={marked}
          aria-describedby={describedBy === '' ? undefined : describedBy}
          onInput={(event) => setLength(event.currentTarget.value.length)}
        />
        <button
          type="button"
          className={styles.reveal}
          aria-label={`${label} zeigen`}
          aria-pressed={revealed}
          onClick={() => setRevealed((current) => !current)}
        >
          <Icon name={revealed ? 'eye-slash' : 'eye'} />
        </button>
      </div>
      <FieldNote
        id={noteId}
        kind={missing === 0 ? 'met' : missing !== undefined && invalid ? 'error' : 'hint'}
      >
        {note}
      </FieldNote>
      <FieldNote id={errorId} kind="error">
        {error}
      </FieldNote>
    </div>
  )
}
