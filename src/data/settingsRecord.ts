import type { ModuleKey } from '@/lib/modules'
import type { LatestRelease } from '@/lib/update'
import type { HouseType } from '@/lib/houseTemplates'
import { orEmpty, orNull, pointInTime, recordWriter, same } from '@/lib/recordFields'
import type { SettingsHouseTypeOptions, SettingsResponse, Update } from './pocketbase-types'

export type Settings = {
  id: string
  disabled_modules: ModuleKey[]
  setup_completed_at: string | null
  house_type: HouseType | null
  jobs: { version: string; seenAt: string } | null
  latest: LatestRelease | null
}

export function settingsFromRecord(record: SettingsResponse): Settings {
  const seenAt = pointInTime(record.jobs_seen_at)
  const checkedAt = pointInTime(record.latest_version_checked_at)
  return {
    id: record.id,
    disabled_modules: record.disabled_modules,
    setup_completed_at: pointInTime(record.setup_completed_at),
    house_type: orNull(record.house_type),
    jobs: seenAt === null ? null : { version: record.jobs_version, seenAt },
    latest:
      checkedAt === null
        ? null
        : { version: record.latest_version, checkedAt, notes: record.latest_version_notes },
  }
}

export const settingsToRecord = recordWriter<
  Partial<Pick<Settings, 'disabled_modules' | 'setup_completed_at' | 'house_type'>>,
  Update<'settings'>
>({
  disabled_modules: same,
  setup_completed_at: orEmpty,
  house_type: (houseType) => orEmpty(houseType) as SettingsHouseTypeOptions,
})
