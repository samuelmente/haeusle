import { useImperativeHandle, useRef, useState, type CSSProperties, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { formText } from '@/components/shared/formText'
import { showWrong } from '@/components/shared/showWrong'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import type { IconName } from '@/components/ui/Icon/Icon.variants'
import { Sheet, type SheetHandle } from '@/components/ui/Sheet/Sheet'
import { SheetActions } from '@/components/ui/SheetActions/SheetActions'
import { TextField } from '@/components/ui/TextField/TextField'
import { parseQuickEntry, type QuickEntry } from '@/lib/shopping/quickEntry'
import type { NewSheetAction } from '@/components/shared/openNewSheet'
import styles from './NewSheet.module.css'

export type NewSheetHandle = {
  // Without an action the sheet offers the ones it has, or opens the only one
  open: (action: NewSheetAction | null) => void
}

type NewSheetProps = {
  ref: Ref<NewSheetHandle>
  actions: readonly NewSheetAction[]
  todoMaxLength: number
  projectMaxLength: number
  onAddTodo: (title: string) => void
  onAddShopping: (entry: QuickEntry) => void
  onAddProject: (title: string) => void
}

const looks = {
  todo: {
    label: 'Todo',
    icon: 'check-square',
    title: 'Neues Todo',
    field: 'Was steht an?',
    missing: 'Einen Titel eintragen.',
  },
  shopping: {
    label: 'Einkauf',
    icon: 'basket',
    title: 'Neuer Einkauf',
    field: 'Was fehlt? Name, Link, @Shop',
    missing: 'Einen Namen oder Link eintragen.',
  },
  project: {
    label: 'Projekt',
    icon: 'paint-roller',
    title: 'Neues Projekt',
    field: 'Wie heißt das Projekt?',
    missing: 'Einen Namen eintragen.',
  },
} as const satisfies Record<
  NewSheetAction,
  { label: string; icon: IconName; title: string; field: string; missing: string }
>

export function NewSheet({
  ref,
  actions,
  todoMaxLength,
  projectMaxLength,
  onAddTodo,
  onAddShopping,
  onAddProject,
}: NewSheetProps) {
  const sheet = useRef<SheetHandle>(null)
  const form = useRef<HTMLFormElement>(null)
  const [action, setAction] = useState<NewSheetAction | null>(null)
  const [missing, setMissing] = useState(false)

  // The field must be in the DOM before focus, still within the same tap
  const focusField = () => form.current?.querySelector('input')?.focus({ preventScroll: true })

  const choose = (chosen: NewSheetAction) => {
    flushSync(() => setAction(chosen))
    focusField()
  }

  useImperativeHandle(ref, () => ({
    open: (chosen) => {
      const only = actions.length === 1 ? actions[0] : undefined
      flushSync(() => setAction(chosen ?? only ?? null))
      sheet.current?.open()
    },
  }))

  const add = (text: string) => {
    if (action === 'todo') onAddTodo(text)
    if (action === 'project') onAddProject(text)
    if (action === 'shopping') onAddShopping(parseQuickEntry(text))
  }

  const maxLength = { todo: todoMaxLength, project: projectMaxLength, shopping: undefined }

  return (
    <Sheet
      ref={sheet}
      title={action === null ? 'Neu anlegen' : looks[action].title}
      onOpen={() => setMissing(false)}
    >
      {action === null ? (
        <div className={styles.form}>
          <ul role="list" className={styles.tiles}>
            {actions.map((key, index) => (
              <li
                key={key}
                className={styles.tile}
                style={{ '--tile-index': index } as CSSProperties}
              >
                <Button size="tile" onClick={() => choose(key)}>
                  <Icon name={looks[key].icon} size="l" />
                  {looks[key].label}
                </Button>
              </li>
            ))}
          </ul>
          <Button size="small" onClick={() => sheet.current?.close()}>
            Abbrechen
          </Button>
        </div>
      ) : (
        <form
          ref={form}
          className={styles.form}
          action={(formData) => {
            const text = formText(formData, 'text').trim()
            if (text === '') {
              showWrong(form.current!, () => setMissing(true))
              return
            }
            sheet.current?.close()
            add(text)
          }}
        >
          <TextField
            label={looks[action].field}
            name="text"
            type="text"
            autoComplete="off"
            maxLength={maxLength[action]}
            error={missing ? looks[action].missing : undefined}
          />
          <SheetActions submitLabel="Anlegen" onCancel={() => sheet.current?.close()} />
        </form>
      )}
    </Sheet>
  )
}
