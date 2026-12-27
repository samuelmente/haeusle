import type { TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { everyQuarterHour } from './quarterHour.ts'

function warn(error: unknown) {
  console.warn(`alive: ${errorText(error)}`)
}

export function reportAlive(pb: TypedPocketBase, version: string) {
  everyQuarterHour(async () => {
    const settings = await pb.collection('settings').getFirstListItem('')
    await pb
      .collection('settings')
      .update(settings.id, { jobs_version: version, jobs_seen_at: new Date().toISOString() })
  }, warn)
}
