import { useQuery } from '@tanstack/react-query'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { iconLabels } from '@/components/ui/Icon/Icon.variants'
import { IconChoice } from '@/components/ui/IconChoice/IconChoice'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { RoomsIconOptions } from '@/data/pocketbase-types'
import {
  deleteRoom,
  moveRoomToFloor,
  roomLimits,
  roomUsesQuery,
  updateRoom,
  useFloors,
  useRooms,
} from '@/data/rooms'
import { useCameFrom } from '@/hooks/useCameFrom'
import { roomUsesText } from '@/lib/rooms'

const icons = Object.values(RoomsIconOptions).map((name) => ({ name, label: iconLabels[name] }))

// The setup shows the same page, Fertig leads back into it
export function RoomDetail({ id, listTo }: { id: string; listTo: string }) {
  const rooms = useRooms()
  const floors = useFloors()
  const cameFrom = useCameFrom()
  // Offline the question goes without the count
  const { data: uses } = useQuery(roomUsesQuery(id))
  const room = rooms.find((candidate) => candidate.id === id)

  if (!room) {
    return (
      <MissingNotice
        title="Diesen Raum gibt es nicht"
        text="Er wurde gelöscht, oder der Link stimmt nicht."
        linkLabel="Zu den Räumen"
        to={listTo}
      />
    )
  }

  return (
    <Page>
      <PageHeader
        name={room.name}
        size="medium"
        leading={<IconTile icon={room.icon} tone="idle" />}
        leadingAlign="center"
        title={
          <InlineTextField
            label="Name"
            value={room.name}
            maxLength={roomLimits.name}
            onCommit={(name) => updateRoom(room.id, { name })}
          />
        }
      />

      {floors.length > 1 && (
        <ChipGroup
          label="Etage"
          options={floors.map((floor) => ({ value: floor.id, label: floor.name }))}
          value={room.floor}
          onChange={(floor) => moveRoomToFloor(rooms, room.id, floor)}
        />
      )}

      <IconChoice
        label="Icon"
        icons={icons}
        value={room.icon}
        tone="idle"
        onChange={(icon) => updateRoom(room.id, { icon })}
      />

      <DetailFooter
        doneTo={cameFrom ?? listTo}
        name={room.name}
        detail={(uses && roomUsesText(uses)) ?? undefined}
        onDelete={() => deleteRoom(room.id)}
      />
    </Page>
  )
}
