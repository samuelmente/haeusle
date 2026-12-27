import { FloorList } from '@/components/blocks/FloorList/FloorList'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import {
  addFloor,
  deleteFloor,
  floorLimits,
  moveFloor,
  renameFloor,
  useFloors,
  useRooms,
} from '@/data/rooms'

export function FloorsEditor() {
  const floors = useFloors()
  const rooms = useRooms()

  return (
    <Page>
      <PageHeader
        title="Geschosse"
        note="Von oben nach unten, so wie sie in der Raum-Liste stehen. Löschen geht, sobald ein Geschoss leer ist."
      />

      <QuickAdd
        variant="field"
        label="Neues Geschoss"
        placeholder="Neues Geschoss"
        submitLabel="Geschoss hinzufügen"
        maxLength={floorLimits.name}
        onAdd={(name) => addFloor(floors, name)}
      />

      <FloorList
        floors={floors.map((floor) => ({
          ...floor,
          rooms: rooms.filter((room) => room.floor === floor.id).length,
        }))}
        maxLength={floorLimits.name}
        onRename={renameFloor}
        onMove={(id, direction) => moveFloor(floors, id, direction)}
        onDelete={deleteFloor}
      />
    </Page>
  )
}
