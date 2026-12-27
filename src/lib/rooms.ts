import { counted } from './counted'

type NamedRoom = { id: string; name: string }

export function roomName(rooms: readonly NamedRoom[], id: string | null): string | null {
  return rooms.find((room) => room.id === id)?.name ?? null
}

export function placeName(rooms: readonly NamedRoom[], id: string | null): string {
  return roomName(rooms, id) ?? 'Ganzes Haus'
}

type OrderedRoom = { id: string; sort_order: number }

export type MoveDirection = 'up' | 'down'

// Numbers all rooms anew, rooms added offline at the same time share a sort_order
export function roomMoves(
  rooms: readonly OrderedRoom[],
  id: string,
  direction: MoveDirection,
): OrderedRoom[] {
  const from = rooms.findIndex((room) => room.id === id)
  const to = direction === 'up' ? from - 1 : from + 1
  const moving = rooms[from]
  const other = rooms[to]
  if (moving === undefined || other === undefined) return []
  return rooms
    .with(from, other)
    .with(to, moving)
    .flatMap((room, index) =>
      room.sort_order === index + 1 ? [] : [{ id: room.id, sort_order: index + 1 }],
    )
}

export type RoomUses = {
  todos: number
  shopping_items: number
  projects: number
  recurring_tasks: number
}

const listOf = new Intl.ListFormat('de', { type: 'conjunction' })

export function roomUsesText(uses: RoomUses): string | null {
  const parts = [
    counted(uses.todos, 'Todo', 'Todos'),
    counted(uses.shopping_items, 'Eintrag im Einkauf', 'Einträge im Einkauf'),
    counted(uses.projects, 'Projekt', 'Projekte'),
    counted(uses.recurring_tasks, 'wiederkehrende Aufgabe', 'wiederkehrende Aufgaben'),
  ].filter((part) => part !== null)
  if (parts.length === 0) return null
  const total = Object.values(uses).reduce((sum, count) => sum + count, 0)
  return `${listOf.format(parts)} ${total === 1 ? 'steht' : 'stehen'} danach ohne Raum.`
}

type PlacedRoom = OrderedRoom & { floor: string }

// The floors come from top to bottom, a floor without rooms leaves no group
export function roomsByFloor<Floor extends { id: string }, Room extends PlacedRoom>(
  floors: readonly Floor[],
  rooms: readonly Room[],
): { floor: Floor; rooms: Room[] }[] {
  const sorted = rooms.toSorted((a, b) => a.sort_order - b.sort_order)
  return floors
    .map((floor) => ({ floor, rooms: sorted.filter((room) => room.floor === floor.id) }))
    .filter((group) => group.rooms.length > 0)
}

// Numbers only the rooms on the floor, the order of the others stays apart by floor
export function floorMoves(
  rooms: readonly PlacedRoom[],
  id: string,
  direction: MoveDirection,
): OrderedRoom[] {
  const floor = rooms.find((room) => room.id === id)?.floor
  const onFloor = rooms
    .filter((room) => room.floor === floor)
    .toSorted((a, b) => a.sort_order - b.sort_order)
  return roomMoves(onFloor, id, direction)
}

export function floorChange(
  rooms: readonly PlacedRoom[],
  id: string,
  floor: string,
): { floor: string; sort_order: number } {
  const last = Math.max(
    0,
    ...rooms
      .filter((room) => room.id !== id && room.floor === floor)
      .map((room) => room.sort_order),
  )
  return { floor, sort_order: last + 1 }
}

// The floors come from top to bottom
export function newRoomFloor(floors: readonly { id: string; name: string }[]): string | null {
  return (floors.find((floor) => floor.name === 'Erdgeschoss') ?? floors[0])?.id ?? null
}
