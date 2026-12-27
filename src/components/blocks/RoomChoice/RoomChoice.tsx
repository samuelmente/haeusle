import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { Icon } from '@/components/ui/Icon/Icon'
import type { IconName } from '@/components/ui/Icon/Icon.variants'

type Room = { id: string; name: string; icon: IconName }

type RoomChoiceProps = {
  label: string
  rooms: readonly Room[]
  value: string | null
  onChange: (value: string | null) => void
}

export function RoomChoice({ label, rooms, value, onChange }: RoomChoiceProps) {
  return (
    <ChipGroup
      label={label}
      options={rooms.map((room) => ({
        value: room.id,
        label: room.name,
        leading: <Icon name={room.icon} size="s" />,
      }))}
      none={{ label: 'Ohne Raum', onSelect: () => onChange(null) }}
      value={value}
      onChange={onChange}
    />
  )
}
