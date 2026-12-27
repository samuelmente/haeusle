import { Icon } from '@/components/ui/Icon/Icon'
import { useCommitField } from '@/components/shared/useCommitField'
import styles from './AddChip.module.css'

type AddChipProps = {
  label: string
  fieldLabel: string
  maxLength: number
  onAdd: (text: string) => void
}

// The field gets the first tap. Only then does the iPhone open the keyboard at once
export function AddChip({ label, fieldLabel, maxLength, onAdd }: AddChipProps) {
  const { key, fieldProps } = useCommitField('', (text) => {
    if (text !== '') onAdd(text)
  })

  return (
    <label className={styles.chip}>
      <Icon name="plus" size="s" />
      <input
        key={key}
        className={styles.input}
        placeholder={label}
        aria-label={fieldLabel}
        maxLength={maxLength}
        autoComplete="off"
        enterKeyHint="done"
        {...fieldProps}
      />
    </label>
  )
}
