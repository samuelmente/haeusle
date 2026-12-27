import { useParams } from 'react-router'
import { SetupSubpage } from '@/components/blocks/SetupFrame/SetupFrame'
import { FloorsEditor } from '@/pages/editors/FloorsEditor/FloorsEditor'
import { RoomDetail } from '@/pages/editors/RoomDetail/RoomDetail'

const roomsStep = '/setup/rooms'

export function SetupFloors() {
  return (
    <SetupSubpage title="Räume" back={roomsStep}>
      <FloorsEditor />
    </SetupSubpage>
  )
}

export function SetupRoom() {
  const { id = '' } = useParams()
  return (
    <SetupSubpage title="Räume" back={roomsStep}>
      <RoomDetail key={id} id={id} listTo={roomsStep} />
    </SetupSubpage>
  )
}
