import { useId, useLayoutEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { Icon } from '@/components/ui/Icon/Icon'
import { cleanText } from '@/components/shared/useCommitField'
import type { TextFieldLabelDisplay } from '@/components/ui/TextField/TextField.variants'
import type { QuickAddVariant } from './QuickAdd.variants'
import styles from './QuickAdd.module.css'

type QuickAddProps = {
  variant: QuickAddVariant
  label: string
  labelDisplay?: TextFieldLabelDisplay
  placeholder: string
  submitLabel: string
  maxLength?: number
  error?: string
  onAdd: (text: string) => boolean | void
}

export function QuickAdd({
  variant,
  label,
  labelDisplay = 'hidden',
  placeholder,
  submitLabel,
  maxLength,
  error,
  onAdd,
}: QuickAddProps) {
  const form = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const errorId = useId()
  const inputId = useId()

  // React drops events while a view transition starts (react/react#37997); layout effect, since passive ones wait for the animation
  useLayoutEffect(() => {
    const element = form.current
    const field = input.current
    if (element === null || field === null) return
    const submit = (event: SubmitEvent) => {
      event.preventDefault()
      const text = cleanText(field.value, 'single')
      if (text === '') return
      // A tap on the button takes the focus, and the error is read out with the field
      if (onAdd(text) === false) field.focus()
      else element.reset()
    }
    element.addEventListener('submit', submit)
    return () => element.removeEventListener('submit', submit)
  }, [onAdd])

  return (
    <div className={styles.quickAdd}>
      {labelDisplay === 'visible' && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <form
        ref={form}
        className={styles.form}
        data-variant={variant}
        data-invalid={error !== undefined}
      >
        {variant !== 'field' && (
          <span className={styles.plus} aria-hidden="true">
            <Icon name="plus" size="s" />
          </span>
        )}
        <input
          ref={input}
          id={inputId}
          className={styles.input}
          placeholder={placeholder}
          aria-label={labelDisplay === 'hidden' ? label : undefined}
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
          maxLength={maxLength}
          autoComplete="off"
        />
        <span className={styles.submit}>
          <Button type="submit" variant="primary" size="icon" aria-label={submitLabel}>
            <Icon name={variant === 'field' ? 'plus' : 'arrow-right'} size="s" />
          </Button>
        </span>
      </form>
      <FieldNote id={errorId} kind="error">
        {error}
      </FieldNote>
    </div>
  )
}
