import { useParams } from 'react-router'
import { RoomDetail } from '@/pages/editors/RoomDetail/RoomDetail'

export function RoomDetailPage() {
  const { id = '' } = useParams()
  // The route stays mounted when switching between rooms
  return <RoomDetail key={id} id={id} listTo="/settings/rooms" />
}
