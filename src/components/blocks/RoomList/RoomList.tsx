import { Fragment } from 'react'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { ListGroup } from '@/components/ui/ListGroup/ListGroup'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { MoveButtons } from '@/components/ui/MoveButtons/MoveButtons'
import { roomsByFloor, type MoveDirection } from '@/lib/rooms'

type Room = {
  id: string
  name: string
  icon: DuotoneIconName
  floor: string
  sort_order: number
}

type Floor = { id: string; name: string; sort_order: number }

type RoomListProps = {
  floors: readonly Floor[]
  rooms: readonly Room[]
  roomTo: (id: string) => string
  onMove: (id: string, direction: MoveDirection) => void
}

export function RoomList({ floors, rooms, roomTo, onMove }: RoomListProps) {
  // One block, or the page's gap would come on top of each heading's own space
  return (
    <div>
      {roomsByFloor(floors, rooms).map(({ floor, rooms: onFloor }) => {
        const list = (
          <ul role="list">
            {onFloor.map((room, index) => (
              <ListRow
                key={room.id}
                as="li"
                start={<IconTile icon={room.icon} tone="idle" />}
                title={room.name}
                titleSize="large"
                to={roomTo(room.id)}
                details={[]}
                end={
                  <MoveButtons
                    name={room.name}
                    index={index}
                    count={onFloor.length}
                    onMove={(direction) => onMove(room.id, direction)}
                  />
                }
              />
            ))}
          </ul>
        )

        // With one floor its name says nothing
        return floors.length > 1 ? (
          <ListGroup key={floor.id} title={floor.name} count={onFloor.length}>
            {list}
          </ListGroup>
        ) : (
          <Fragment key={floor.id}>{list}</Fragment>
        )
      })}
    </div>
  )
}
