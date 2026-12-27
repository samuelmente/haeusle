import { useId } from 'react'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import type {
  TextFieldHeight,
  TextFieldLabelDisplay,
  TextFieldType,
  TextFieldWidth,
} from './TextField.variants'
import { useCommitField } from '@/components/shared/useCommitField'
import styles from './TextField.module.css'

type TextFieldProps = {
  label: string
  labelDisplay?: TextFieldLabelDisplay
  type: TextFieldType
  width?: TextFieldWidth
  height?: TextFieldHeight
  autoComplete?: string
  maxLength?: number
  placeholder?: string
  invalid?: boolean
  error?: string
  hint?: string
  autoFocus?: boolean
  suggestions?: readonly string[]
} & (
  | { name: string; defaultValue?: string; value?: undefined; onCommit?: undefined }
  | {
      value: string
      onCommit: (value: string) => boolean | void
      name?: undefined
      defaultValue?: undefined
    }
)

export function TextField(props: TextFieldProps) {
  const {
    label,
    labelDisplay = 'visible',
    type,
    width = 'full',
    height = 'short',
    autoComplete,
    maxLength,
    placeholder,
    invalid = false,
    error,
    hint,
    autoFocus,
    suggestions,
  } = props
  const id = useId()
  const listId = useId()
  const errorId = useId()
  const hintId = useId()
  const marked = invalid || error !== undefined

  // Safari drops 17,80 from type="number" in some languages
  const inputType =
    type === 'code' || type === 'decimal' || type === 'integer' || type === 'initials'
      ? 'text'
      : type
  const inputMode = type === 'decimal' ? 'decimal' : type === 'integer' ? 'numeric' : undefined
  // Spell checks mark addresses
  const literal = type === 'code' || type === 'email'

  const commit = useCommitField(
    props.value ?? '',
    (text) => props.onCommit?.(text),
    type === 'multiline' ? 'multi' : 'single',
  )
  const inForm = props.onCommit === undefined
  const key = inForm ? undefined : commit.key

  const describedBy = [hint === undefined ? '' : hintId, error === undefined ? '' : errorId]
    .join(' ')
    .trim()

  const fieldProps = {
    id,
    className: styles.input,
    'aria-label': labelDisplay === 'hidden' ? label : undefined,
    autoComplete,
    maxLength,
    placeholder,
    autoFocus,
    'aria-invalid': marked,
    'aria-describedby': describedBy === '' ? undefined : describedBy,
    ...(inForm ? { name: props.name, defaultValue: props.defaultValue } : commit.fieldProps),
  }

  return (
    <div className={styles.field}>
      {labelDisplay === 'visible' && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.box} data-width={width} data-invalid={marked}>
        {type === 'multiline' ? (
          <textarea key={key} data-type={type} data-height={height} {...fieldProps} />
        ) : (
          <input
            key={key}
            data-type={type}
            type={inputType}
            inputMode={inputMode}
            enterKeyHint={inForm ? undefined : 'done'}
            autoCorrect={literal ? 'off' : undefined}
            autoCapitalize={literal ? 'none' : undefined}
            spellCheck={literal ? false : undefined}
            list={suggestions === undefined ? undefined : listId}
            {...fieldProps}
          />
        )}
        {suggestions !== undefined && (
          <datalist id={listId}>
            {suggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
        )}
      </div>
      <FieldNote id={hintId} kind="hint">
        {hint}
      </FieldNote>
      <FieldNote id={errorId} kind="error">
        {error}
      </FieldNote>
    </div>
  )
}
