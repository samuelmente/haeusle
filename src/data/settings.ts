import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import type { JobsSeen } from '@/lib/diagnosis'
import { templateChanges, type HouseType } from '@/lib/houseTemplates'
import { enabledModules, modules, type ModuleKey } from '@/lib/modules'
import { availableUpdate, type LatestRelease } from '@/lib/update'
import { collections } from './collections'
import { newRecordId } from './recordId'
import type { Floor, Room } from './rooms'
import { saveChanges } from './saveChange'
import type { Settings } from './settingsRecord'

const settingsQuery = queryOptions({
  queryKey: collections.settings.queryKey,
  queryFn: collections.settings.list,
})

type ModulesValue = {
  enabled: ModuleKey[]
  isOn: (key: ModuleKey) => boolean
  switchModule: (key: ModuleKey, on: boolean) => void
}

function useSettings(): Settings {
  const [settings]: (Settings | undefined)[] = useSuspenseQuery(settingsQuery).data
  // Unreachable: the migration adds the only record. The throw only narrows the type
  if (settings === undefined) {
    throw new Error('The settings record is missing')
  }
  return settings
}

export function useModules(): ModulesValue {
  const settings = useSettings()
  const disabled = settings.disabled_modules
  const enabled = enabledModules(modules, disabled)

  return {
    enabled,
    isOn: (key) => enabled.includes(key),
    switchModule: (key, on) => {
      const disabled_modules = on ? disabled.filter((other) => other !== key) : [...disabled, key]
      saveChanges([collections.settings.update(settings.id, { disabled_modules })])
    },
  }
}

export function useSetup(): { completed: boolean; complete: () => void } {
  const settings = useSettings()
  return {
    completed: settings.setup_completed_at !== null,
    complete: () => {
      const setup_completed_at = new Date().toISOString()
      saveChanges([collections.settings.update(settings.id, { setup_completed_at })])
    },
  }
}

type HouseTypeValue = {
  houseType: HouseType | null
  setHouseType: (house_type: HouseType) => void
  // Swaps the rooms of the old template for the new one, their own rooms stay
  chooseTemplate: (floors: readonly Floor[], rooms: readonly Room[], house_type: HouseType) => void
}

export function useHouseType(): HouseTypeValue {
  const settings = useSettings()
  return {
    houseType: settings.house_type,
    setHouseType: (house_type) => {
      saveChanges([collections.settings.update(settings.id, { house_type })])
    },
    chooseTemplate: (floors, rooms, house_type) => {
      const changes = templateChanges(floors, rooms, settings.house_type, house_type, newRecordId)
      saveChanges([
        // A floor goes only once its rooms are gone or moved, a room moves only to a floor that exists
        ...changes.removeRooms.map((id) => collections.rooms.remove(id)),
        ...changes.addFloors.map((floor) => collections.floors.create(floor)),
        ...changes.moveRooms.map(({ id, floor, sort_order }) =>
          collections.rooms.update(id, { floor, sort_order }),
        ),
        ...changes.removeFloors.map((id) => collections.floors.remove(id)),
        ...changes.moveFloors.map(({ id, sort_order }) =>
          collections.floors.update(id, { sort_order }),
        ),
        ...changes.addRooms.map((room) => collections.rooms.create({ ...room, id: newRecordId() })),
        collections.settings.update(settings.id, { house_type }),
      ])
    },
  }
}

export function useJobsSeen(): JobsSeen | null {
  const { jobs } = useSettings()
  return jobs === null ? null : { version: jobs.version, seenAt: new Date(jobs.seenAt) }
}

export function useUpdate(): (Omit<LatestRelease, 'checkedAt'> & { checkedAt: Date }) | null {
  const update = availableUpdate(useSettings().latest, __APP_VERSION__)
  return update === null ? null : { ...update, checkedAt: new Date(update.checkedAt) }
}
