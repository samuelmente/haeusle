import { HouseTypeChoice } from '@/components/blocks/HouseTypeChoice/HouseTypeChoice'
import { useFloors, useRooms } from '@/data/rooms'
import { useHouseType } from '@/data/settings'
import { RoomsEditor } from '@/pages/editors/RoomsEditor/RoomsEditor'
import styles from './SetupPage.module.css'

export function RoomsStep() {
  const rooms = useRooms()
  const floors = useFloors()
  const { houseType, chooseTemplate } = useHouseType()

  return (
    <div className={styles.step}>
      <HouseTypeChoice value={houseType} onChange={(type) => chooseTemplate(floors, rooms, type)} />
      <RoomsEditor floors={floors} rooms={rooms} base="/setup/rooms" />
      <p className={styles.note}>
        Maße und mehr tragt ihr später im Raum ein. Ändern geht jederzeit in den Einstellungen unter
        Räume.
      </p>
    </div>
  )
}
