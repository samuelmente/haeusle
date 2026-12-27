import { orEmpty, pointInTime, recordWriter, same } from '@/lib/recordFields'
import type { ThanksResponse, Update } from './pocketbase-types'

export type Thanks = {
  id: string
  from: string
  to: string
  delivered_at: string | null
}

export function thanksFromRecord(record: ThanksResponse): Thanks {
  return {
    id: record.id,
    from: record.from,
    to: record.to,
    delivered_at: pointInTime(record.delivered_at),
  }
}

export const thanksToRecord = recordWriter<Partial<Omit<Thanks, 'id'>>, Update<'thanks'>>({
  from: same,
  to: same,
  delivered_at: orEmpty,
})
