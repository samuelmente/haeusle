import { recordWriter, same } from '@/lib/recordFields'
import type { FloorsResponse, Update } from './pocketbase-types'
import type { Floor } from './rooms'

export function floorFromRecord(record: FloorsResponse): Floor {
  return { id: record.id, name: record.name, sort_order: record.sort_order }
}

export const floorToRecord = recordWriter<Partial<Omit<Floor, 'id'>>, Update<'floors'>>({
  name: same,
  sort_order: same,
})
