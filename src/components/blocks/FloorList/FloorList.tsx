import { useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { Icon } from '@/components/ui/Icon/Icon'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { MoveButtons } from '@/components/ui/MoveButtons/MoveButtons'
import { counted } from '@/lib/counted'
import type { MoveDirection } from '@/lib/rooms'
import styles from './FloorList.module.css'

type Floor = { id: string; name: string; rooms: number }

type FloorListProps = {
  floors: readonly Floor[]
  maxLength: number
  onRename: (id: string, name: string) => void
  onMove: (id: string, direction: MoveDirection) => void
  onDelete: (id: string) => void
}

export function FloorList({ floors, maxLength, onRename, onMove, onDelete }: FloorListProps) {
  const [full, setFull] = useState<Floor | null>(null)

  const remove = (floor: Floor) => {
    if (floor.rooms === 0) onDelete(floor.id)
    else setFull(floor)
  }

  return (
    <>
      <ul role="list">
        {floors.map((floor, index) => (
          <li key={floor.id} className={styles.row}>
            <span className={styles.text}>
              <span className={styles.name}>
                <InlineTextField
                  label={`Name von „${floor.name}“`}
                  value={floor.name}
                  maxLength={maxLength}
                  onCommit={(name) => onRename(floor.id, name)}
                />
              </span>
              <span className={styles.count}>
                {counted(floor.rooms, 'Raum', 'Räume') ?? 'Leer'}
              </span>
            </span>
            <MoveButtons
              name={floor.name}
              index={index}
              count={floors.length}
              onMove={(direction) => onMove(floor.id, direction)}
            />
            <Button
              variant="danger"
              size="icon"
              aria-label={`„${floor.name}“ löschen`}
              onClick={() => remove(floor)}
            >
              <Icon name="trash" size="s" />
            </Button>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={full !== null}
        message={`„${full?.name ?? ''}“ hat noch ${counted(full?.rooms ?? 0, 'Raum', 'Räume') ?? ''}`}
        detail="Verschiebt die Räume erst in ein anderes Geschoss. Leer lässt es sich löschen."
        confirmLabel="Verstanden"
        onCancel={() => setFull(null)}
      />
    </>
  )
}
