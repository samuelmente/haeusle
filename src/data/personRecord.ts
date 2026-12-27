import { DEFAULT_MORNING_TIME } from '@/lib/push/morning'
import { orEmpty, orNull, pointInTime, recordWriter, same } from '@/lib/recordFields'
import type { PersonEntry } from './people'
import type { Update, UsersResponse } from './pocketbase-types'

export const DEFAULT_COMPANION = 'teddy'

export function personFromRecord(record: UsersResponse): PersonEntry {
  return {
    id: record.id,
    name: record.name,
    email: orNull(record.email),
    initials: record.initials,
    tone: record.tone,
    notify_time: record.notify_time || DEFAULT_MORNING_TIME,
    notify_types: record.notify_types,
    companion: orNull(record.companion) ?? DEFAULT_COMPANION,
    brief_seen_at: pointInTime(record.brief_seen_at),
    brief_later_until: pointInTime(record.brief_later_until),
  }
}

export const personToRecord = recordWriter<Partial<Omit<PersonEntry, 'id'>>, Update<'users'>>({
  name: same,
  email: orEmpty,
  initials: same,
  tone: same,
  notify_time: same,
  notify_types: same,
  companion: same,
  brief_seen_at: orEmpty,
  brief_later_until: orEmpty,
})
