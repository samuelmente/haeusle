import { RoomList } from '@/components/blocks/RoomList/RoomList'
import { Icon } from '@/components/ui/Icon/Icon'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { counted } from '@/lib/counted'
import { addRoom, moveRoom, roomLimits, type Floor, type Room } from '@/data/rooms'
import styles from './RoomsEditor.module.css'

type RoomsEditorProps = {
  floors: readonly Floor[]
  rooms: readonly Room[]
  // The setup opens rooms and floors on its own pages
  base: string
}

export function RoomsEditor({ floors, rooms, base }: RoomsEditorProps) {
  return (
    <>
      <QuickAdd
        variant="field"
        label="Neuer Raum"
        placeholder="Neuer Raum"
        submitLabel="Raum hinzufügen"
        maxLength={roomLimits.name}
        onAdd={(name) => addRoom(rooms, floors, name)}
      />

      <RoomList
        floors={floors}
        rooms={rooms}
        roomTo={(id) => `${base}/${id}`}
        onMove={(id, direction) => moveRoom(rooms, id, direction)}
      />

      <div className={styles.floors}>
        <ListRow
          start={null}
          title="Geschosse bearbeiten"
          to={`${base}/floors`}
          details={[
            `${counted(floors.length, 'Geschoss', 'Geschosse') ?? 'Keine Geschosse'}, umbenennen und sortieren`,
          ]}
          end={<Icon name="caret-right" size="s" />}
        />
      </div>
    </>
  )
}
