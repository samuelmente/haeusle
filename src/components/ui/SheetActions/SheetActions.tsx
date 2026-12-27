import { Button } from '@/components/ui/Button/Button'
import styles from './SheetActions.module.css'

type SheetActionsProps = {
  submitLabel: string
  onCancel: () => void
}

export function SheetActions({ submitLabel, onCancel }: SheetActionsProps) {
  return (
    <div className={styles.actions}>
      <Button size="small" onClick={onCancel}>
        Abbrechen
      </Button>
      <Button type="submit" variant="primary" size="small">
        {submitLabel}
      </Button>
    </div>
  )
}
