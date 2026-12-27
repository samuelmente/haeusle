import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import type { EmphasisTone } from '@/components/ui/Emphasis/Emphasis.variants'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { Sheet, type SheetHandle, type SheetOpenHandle } from '@/components/ui/Sheet/Sheet'
import { SheetActions } from '@/components/ui/SheetActions/SheetActions'
import styles from './AssignSheet.module.css'

type AssignDetail = {
  label: string
  emphasis: EmphasisTone | null
}

type AssignEntry = {
  id: string
  title: string
  details: readonly AssignDetail[]
}

type AssignSheetProps = {
  ref: Ref<SheetOpenHandle>
  title: string
  entries: readonly AssignEntry[]
  onAssign: (ids: string[]) => void
}

export function AssignSheet({ ref, title, entries, onAssign }: AssignSheetProps) {
  const sheet = useRef<SheetHandle>(null)
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set())

  useImperativeHandle(ref, () => ({ open: () => sheet.current?.open() }))

  const choose = (id: string, checked: boolean) =>
    setChosen((current) => {
      const next = new Set(current)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })

  return (
    <Sheet ref={sheet} title={title} onOpen={() => setChosen(new Set())}>
      <form
        className={styles.form}
        action={() => {
          sheet.current?.close()
          // Leaves out entries that someone else assigned while the sheet was open
          onAssign(entries.filter((entry) => chosen.has(entry.id)).map((entry) => entry.id))
        }}
      >
        <ul role="list" className={styles.list}>
          {entries.map((entry) => (
            <li key={entry.id} className={styles.item}>
              <ListRow
                as="label"
                start={
                  <Checkbox
                    checked={chosen.has(entry.id)}
                    onChange={(checked) => choose(entry.id, checked)}
                    label={entry.title}
                  />
                }
                title={entry.title}
                to={null}
                details={entry.details.map(({ label, emphasis }, index) => (
                  <Emphasis key={index} tone={emphasis}>
                    {label}
                  </Emphasis>
                ))}
              />
            </li>
          ))}
        </ul>
        <SheetActions submitLabel="Zuordnen" onCancel={() => sheet.current?.close()} />
      </form>
    </Sheet>
  )
}
