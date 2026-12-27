import { HouseTypeChoice } from '@/components/blocks/HouseTypeChoice/HouseTypeChoice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { useFloors, useRooms } from '@/data/rooms'
import { useHouseType } from '@/data/settings'
import { RoomsEditor } from '@/pages/editors/RoomsEditor/RoomsEditor'

export function RoomsSettingsPage() {
  const rooms = useRooms()
  const floors = useFloors()
  const { houseType, setHouseType } = useHouseType()

  return (
    <Page>
      <PageHeader title="Räume" />

      <HouseTypeChoice
        value={houseType}
        onChange={setHouseType}
        hint="Ändert keine Räume. Häusle braucht die Art des Hauses etwa fürs Hausbild."
      />

      <RoomsEditor floors={floors} rooms={rooms} base="/settings/rooms" />
    </Page>
  )
}
