import { useId, useRef } from 'react'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Icon } from '@/components/ui/Icon/Icon'
import { useCommitField } from '@/components/shared/useCommitField'
import styles from './InlineTextField.module.css'

type InlineTextFieldProps = {
  label: string
  value: string
  maxLength: number
  error?: string
  onCommit: (value: string) => void
}

export function InlineTextField({
  label,
  value,
  maxLength,
  error,
  onCommit,
}: InlineTextFieldProps) {
  const errorId = useId()
  const { key, fieldProps } = useCommitField(value, (text) => {
    if (text !== '') onCommit(text)
  })
  const focusingPress = useRef(false)

  return (
    <span className={styles.stack}>
      <label className={styles.field}>
        <textarea
          key={key}
          className={styles.input}
          aria-label={label}
          maxLength={maxLength}
          enterKeyHint="done"
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          {...fieldProps}
          onFocus={(event) => {
            fieldProps.onFocus()
            event.currentTarget.select()
          }}
          onMouseDown={(event) => {
            focusingPress.current = document.activeElement !== event.currentTarget
          }}
          // The pointerup after focusing would place the caret and clear the selection
          onMouseUp={(event) => {
            if (focusingPress.current) event.preventDefault()
            focusingPress.current = false
          }}
        />
        <span className={styles.pencil}>
          <Icon name="pencil-simple" size="s" />
        </span>
      </label>
      <FieldNote id={errorId} kind="error">
        {error}
      </FieldNote>
    </span>
  )
}
