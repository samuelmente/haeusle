import type { ReactNode } from 'react'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import styles from './TodoNote.module.css'

type TodoNoteProps = (
  | { variant: 'full'; maxLength: number; onAdd: (title: string) => void }
  | { variant: 'preview' }
  | { variant: 'plain' }
) & { children?: ReactNode }

export function TodoNote(props: TodoNoteProps) {
  return (
    <div className={styles.note} data-variant={props.variant}>
      {props.variant !== 'plain' && <span className={styles.tape} aria-hidden="true" />}
      <div className={styles.paper}>
        {props.variant === 'full' && (
          <QuickAdd
            variant="note"
            label="Neues Todo"
            placeholder="Was steht an?"
            submitLabel="Todo hinzufügen"
            maxLength={props.maxLength}
            onAdd={props.onAdd}
          />
        )}
        {props.children}
      </div>
    </div>
  )
}
