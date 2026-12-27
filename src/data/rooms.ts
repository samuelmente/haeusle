import { queryOptions, useSuspenseQueries, useSuspenseQuery } from '@tanstack/react-query'
import {
  floorChange,
  floorMoves,
  newRoomFloor,
  roomMoves,
  roomsByFloor,
  type MoveDirection,
  type RoomUses,
} from '@/lib/rooms'
import { collections } from './collections'
import type { RoomsIconOptions } from './pocketbase-types'
import { pb } from './pocketbase'
import { newRecordId } from './recordId'
import { saveChanges } from './saveChange'

export type Room = {
  id: string
  name: string
  floor: string
  // No `as`: an icon name unknown to Icon must fail the type check
  icon: RoomsIconOptions
  sort_order: number
}

// Must match the rooms migration
export const roomLimits = { name: 100 } as const

// Must match the floors migration
export const floorLimits = { name: 40 } as const

export type RoomChanges = Partial<Pick<Room, 'name' | 'icon'>>

export type Floor = { id: string; name: string; sort_order: number }

export const roomsQuery = queryOptions({
  queryKey: collections.rooms.queryKey,
  queryFn: collections.rooms.list,
})

export const floorsQuery = queryOptions({
  queryKey: collections.floors.queryKey,
  queryFn: collections.floors.list,
  select: (floors: Floor[]) => floors.toSorted((a, b) => a.sort_order - b.sort_order),
})

// From the top floor down, as the rooms page lists them
export function useRooms(): Room[] {
  const [{ data: rooms }, { data: floors }] = useSuspenseQueries({
    queries: [roomsQuery, floorsQuery],
  })
  return roomsByFloor(floors, rooms).flatMap((group) => group.rooms)
}

// From top to bottom
export function useFloors(): Floor[] {
  return useSuspenseQuery(floorsQuery).data
}

// A house without floors gets a ground floor with its first room
export function addRoom(rooms: readonly Room[], floors: readonly Floor[], name: string) {
  const id = newRecordId()
  const floor = newRoomFloor(floors)
  if (floor !== null) {
    saveChanges([
      collections.rooms.create({ id, name, icon: 'door', ...floorChange(rooms, id, floor) }),
    ])
    return
  }
  const ground: Floor = { id: newRecordId(), name: 'Erdgeschoss', sort_order: 1 }
  saveChanges([
    collections.floors.create(ground),
    collections.rooms.create({ id, name, icon: 'door', floor: ground.id, sort_order: 1 }),
  ])
}

export function updateRoom(id: string, changes: RoomChanges) {
  saveChanges([collections.rooms.update(id, changes)])
}

export function moveRoom(rooms: readonly Room[], id: string, direction: MoveDirection) {
  saveChanges(
    floorMoves(rooms, id, direction).map(({ id: moved, sort_order }) =>
      collections.rooms.update(moved, { sort_order }),
    ),
  )
}

export function moveRoomToFloor(rooms: readonly Room[], id: string, floor: string) {
  saveChanges([collections.rooms.update(id, floorChange(rooms, id, floor))])
}

// A new floor comes first, next to the field it was typed into
export function addFloor(floors: readonly Floor[], name: string) {
  const top = floors[0]?.sort_order ?? 1
  saveChanges([collections.floors.create({ id: newRecordId(), name, sort_order: top - 1 })])
}

export function renameFloor(id: string, name: string) {
  saveChanges([collections.floors.update(id, { name })])
}

export function moveFloor(floors: readonly Floor[], id: string, direction: MoveDirection) {
  saveChanges(
    roomMoves(floors, id, direction).map(({ id: moved, sort_order }) =>
      collections.floors.update(moved, { sort_order }),
    ),
  )
}

// The server refuses a floor with rooms, FloorList only deletes empty ones
export function deleteFloor(id: string) {
  saveChanges([collections.floors.remove(id)])
}

export function deleteRoom(id: string) {
  saveChanges([collections.rooms.remove(id)])
}

// Counts on the server, the lists in the cache leave out older entries
export function roomUsesQuery(id: string) {
  return queryOptions({
    queryKey: ['room-uses', id],
    // Entries added since the last visit count too
    staleTime: 0,
    queryFn: async (): Promise<RoomUses> => {
      const filter = pb.filter('room = {:id}', { id })
      const count = async (
        collection: 'todos' | 'shopping_items' | 'projects' | 'recurring_tasks',
      ) => (await pb.collection(collection).getList(1, 1, { filter, fields: 'id' })).totalItems
      const [todos, shopping_items, projects, recurring_tasks] = await Promise.all([
        count('todos'),
        count('shopping_items'),
        count('projects'),
        count('recurring_tasks'),
      ])
      return { todos, shopping_items, projects, recurring_tasks }
    },
  })
}
