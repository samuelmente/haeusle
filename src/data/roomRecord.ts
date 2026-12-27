import { recordWriter, same } from '@/lib/recordFields'
import type { RoomsResponse, Update } from './pocketbase-types'
import type { Room } from './rooms'

export function roomFromRecord(record: RoomsResponse): Room {
  return {
    id: record.id,
    name: record.name,
    floor: record.floor,
    icon: record.icon,
    sort_order: record.sort_order,
  }
}

export const roomToRecord = recordWriter<Partial<Omit<Room, 'id'>>, Update<'rooms'>>({
  name: same,
  floor: same,
  icon: same,
  sort_order: same,
})
