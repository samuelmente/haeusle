import { sameName } from './names'

export const houseTypes = ['terraced', 'detached', 'apartment'] as const

export type HouseType = (typeof houseTypes)[number]

// From top to bottom, as the floors list shows them
const templateFloors = ['Dachgeschoss', 'Obergeschoss', 'Erdgeschoss', 'Keller', 'Außen'] as const

type TemplateFloor = (typeof templateFloors)[number]

type TemplateRoom = { name: string; icon: string; floor: TemplateFloor }

const room = <Icon extends string>(name: string, icon: Icon, floor: TemplateFloor) => ({
  name,
  icon,
  floor,
})

const houseTemplates = {
  terraced: [
    room('Dachboden', 'ladder', 'Dachgeschoss'),
    room('Schlafzimmer', 'bed', 'Obergeschoss'),
    room('Kinderzimmer', 'baby', 'Obergeschoss'),
    room('Bad', 'bathtub', 'Obergeschoss'),
    room('Flur', 'door', 'Erdgeschoss'),
    room('Küche', 'cooking-pot', 'Erdgeschoss'),
    room('Wohnzimmer', 'couch', 'Erdgeschoss'),
    room('Gäste-WC', 'toilet', 'Erdgeschoss'),
    room('Keller', 'package', 'Keller'),
    room('Hauswirtschaft', 'washing-machine', 'Keller'),
    room('Garten', 'tree', 'Außen'),
  ],
  detached: [
    room('Schlafzimmer', 'bed', 'Obergeschoss'),
    room('Kinderzimmer', 'baby', 'Obergeschoss'),
    room('Arbeitszimmer', 'desk', 'Obergeschoss'),
    room('Bad', 'bathtub', 'Obergeschoss'),
    room('Flur', 'door', 'Erdgeschoss'),
    room('Küche', 'cooking-pot', 'Erdgeschoss'),
    room('Wohnzimmer', 'couch', 'Erdgeschoss'),
    room('Esszimmer', 'fork-knife', 'Erdgeschoss'),
    room('Gäste-WC', 'toilet', 'Erdgeschoss'),
    room('Keller', 'package', 'Keller'),
    room('Heizung', 'flame', 'Keller'),
    room('Hauswirtschaft', 'washing-machine', 'Keller'),
    room('Garage', 'garage', 'Außen'),
    room('Garten', 'tree', 'Außen'),
  ],
  apartment: [
    room('Flur', 'door', 'Erdgeschoss'),
    room('Küche', 'cooking-pot', 'Erdgeschoss'),
    room('Wohnzimmer', 'couch', 'Erdgeschoss'),
    room('Schlafzimmer', 'bed', 'Erdgeschoss'),
    room('Bad', 'bathtub', 'Erdgeschoss'),
    room('Abstellraum', 'package', 'Erdgeschoss'),
    room('Kellerabteil', 'package', 'Keller'),
    room('Balkon', 'sun-horizon', 'Außen'),
  ],
} as const satisfies Record<HouseType, readonly TemplateRoom[]>

type TemplateEntry = (typeof houseTemplates)[HouseType][number]

type Floor = { id: string; name: string; sort_order: number }

type Room = { id: string; name: string; floor: string; sort_order: number }

type TemplateChanges = {
  removeRooms: string[]
  removeFloors: string[]
  addFloors: Floor[]
  moveFloors: Pick<Floor, 'id' | 'sort_order'>[]
  moveRooms: Pick<Room, 'id' | 'floor' | 'sort_order'>[]
  addRooms: { name: string; icon: TemplateEntry['icon']; floor: string; sort_order: number }[]
}

// Rooms only the old template has go, rooms both have follow the new one, their own stay
export function templateChanges(
  floors: readonly Floor[],
  rooms: readonly Room[],
  from: HouseType | null,
  to: HouseType,
  newId: () => string,
): TemplateChanges {
  const template: readonly TemplateEntry[] = houseTemplates[to]
  const old: readonly TemplateEntry[] = from === null ? [] : houseTemplates[from]
  const entryOf = (entries: readonly TemplateEntry[], room: Room) =>
    entries.find((entry) => sameName(entry.name, room.name))
  const floorName = (id: string) => floors.find((floor) => floor.id === id)?.name ?? ''
  const removed = rooms.filter((room) => entryOf(old, room) && !entryOf(template, room))
  const moving = rooms.filter((room) => {
    const before = entryOf(old, room)
    const after = entryOf(template, room)
    return (
      before !== undefined &&
      after !== undefined &&
      sameName(floorName(room.floor), before.floor) &&
      !sameName(before.floor, after.floor)
    )
  })
  const staying = rooms.filter((room) => !removed.includes(room) && !moving.includes(room))

  const emptied = floors.filter(
    (floor) =>
      old.some((entry) => sameName(entry.floor, floor.name)) &&
      !template.some((entry) => sameName(entry.floor, floor.name)) &&
      !staying.some((room) => room.floor === floor.id),
  )
  const ordered: { id: string; name: string; added?: true }[] = floors
    .filter((floor) => !emptied.includes(floor))
    .toSorted((a, b) => a.sort_order - b.sort_order)
  for (const name of templateFloors) {
    const missing = !ordered.some((floor) => sameName(floor.name, name))
    if (!missing || !template.some((entry) => entry.floor === name)) continue
    const rank = templateFloors.indexOf(name)
    const below = ordered.findIndex(
      (floor) => templateFloors.indexOf(floor.name as TemplateFloor) > rank,
    )
    ordered.splice(below === -1 ? ordered.length : below, 0, { id: newId(), name, added: true })
  }
  const numbered = ordered.map((floor, index) => ({ ...floor, sort_order: index + 1 }))

  const last = new Map<string, number>()
  for (const room of staying) {
    last.set(room.floor, Math.max(last.get(room.floor) ?? 0, room.sort_order))
  }
  const placed = template
    .filter((entry) => !staying.some((room) => sameName(room.name, entry.name)))
    .map((entry) => {
      const floor = numbered.find((candidate) => sameName(candidate.name, entry.floor))
      // Unreachable: every floor of the template is in the list. The throw only narrows the type
      if (floor === undefined) throw new Error(`The floor ${entry.floor} is missing`)
      const sort_order = (last.get(floor.id) ?? 0) + 1
      last.set(floor.id, sort_order)
      const room = moving.find((candidate) => sameName(candidate.name, entry.name))
      return { entry, room, floor: floor.id, sort_order }
    })

  return {
    removeRooms: removed.map((room) => room.id),
    removeFloors: emptied.map((floor) => floor.id),
    addFloors: numbered
      .filter((floor) => floor.added)
      .map(({ id, name, sort_order }) => ({ id, name, sort_order })),
    moveFloors: numbered
      .filter(
        (floor) =>
          !floor.added &&
          floors.find((other) => other.id === floor.id)?.sort_order !== floor.sort_order,
      )
      .map(({ id, sort_order }) => ({ id, sort_order })),
    moveRooms: placed.flatMap(({ room, floor, sort_order }) =>
      room === undefined ? [] : [{ id: room.id, floor, sort_order }],
    ),
    addRooms: placed.flatMap(({ entry, room, floor, sort_order }) =>
      room === undefined ? [{ ...entry, floor, sort_order }] : [],
    ),
  }
}
