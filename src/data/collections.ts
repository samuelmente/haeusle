import {
  RecordService,
  type RecordListOptions,
  type RecordOptions,
  type RecordSubscribeOptions,
  type RecordSubscription,
} from 'pocketbase'
import { toCalendarDay } from '@/lib/calendarDay'
import { liveClaimChange } from '@/lib/todos/claim'
import { binFromRecord, binToRecord, pickupFromRecord, pickupToRecord } from './binRecord'
import { floorFromRecord, floorToRecord } from './floorRecord'
import { addLiveClaim, dropLiveClaim } from './liveClaims'
import { getUserId, pb } from './pocketbase'
import type { CollectionResponses } from './pocketbase-types'
import { personFromRecord, personToRecord } from './personRecord'
import { projectFromRecord, projectToRecord } from './projectRecord'
import { queryClient } from './queryClient'
import { recurringCostFromRecord, recurringCostToRecord } from './recurringCostRecord'
import { recurringTaskFromRecord, recurringTaskToRecord } from './recurringTaskRecord'
import { roomFromRecord, roomToRecord } from './roomRecord'
import { settingsFromRecord, settingsToRecord } from './settingsRecord'
import { applyEvent, listKey, withPendingWrites } from './saveChange'
import type { QueuedWrite, WriteCollection } from './queuedWrite'
import { shoppingFields } from './shoppingFields'
import { shoppingItemFromRecord, shoppingItemToRecord } from './shoppingRecord'
import { thanksFromRecord, thanksToRecord } from './thanksRecord'
import { categoryFromRecord, categoryToRecord, todoFromRecord, todoToRecord } from './todoRecord'

// Every read and event of the collection carries only these fields. getFullList goes through getList
class FieldsService<R> extends RecordService<R> {
  readonly fields: string

  constructor(collection: string, fields: readonly string[]) {
    super(pb, collection)
    this.fields = fields.join(',')
  }

  override getList<T = R>(page?: number, perPage?: number, options?: RecordListOptions) {
    return super.getList<T>(page, perPage, { fields: this.fields, ...options })
  }

  override getOne<T = R>(id: string, options?: RecordOptions) {
    return super.getOne<T>(id, { fields: this.fields, ...options })
  }

  override subscribe<T = R>(
    topic: string,
    callback: (data: RecordSubscription<T>) => void,
    options?: RecordSubscribeOptions,
  ) {
    return super.subscribe<T>(topic, callback, { fields: this.fields, ...options })
  }
}

type Definition<C extends WriteCollection, T> = {
  fromRecord: (record: CollectionResponses[C]) => T
  toRecord: (changes: Partial<Omit<T, 'id'>>) => Record<string, unknown>
  // Everything without it
  fields?: readonly (keyof CollectionResponses[C] & string)[]
  onEvent?: (action: string, entry: T, before: T | undefined) => void
}

function defineCollection<C extends WriteCollection, T extends { id: string }>(
  collection: C,
  { fromRecord, toRecord, fields, onEvent }: Definition<C, T>,
) {
  const queryKey = listKey(collection)
  const records: RecordService<CollectionResponses[C]> =
    fields === undefined ? pb.collection(collection) : new FieldsService(collection, fields)
  const listFrom = (list: readonly CollectionResponses[C][]) =>
    withPendingWrites(collection, list.map(fromRecord))
  return {
    collection,
    queryKey,
    records,
    fromRecord,
    listFrom,
    list: async () => listFrom(await records.getFullList()),
    applyEvent: (action: string, ...entries: T[]) => applyEvent(collection, action, ...entries),
    subscribe: () =>
      records.subscribe('*', ({ action, record }) => {
        const entry = fromRecord(record)
        if (onEvent) {
          const before = queryClient
            .getQueryData<T[]>(queryKey)
            ?.find((candidate) => candidate.id === entry.id)
          onEvent(action, entry, before)
        }
        applyEvent(collection, action, entry)
      }),
    // By topic: a failed subscription returns no unsubscribe, and the SDK keeps its listener
    unsubscribe: () => records.unsubscribe('*'),
    create: (entry: T): QueuedWrite => ({
      collection,
      action: 'create',
      id: entry.id,
      entry,
      body: toRecord(entry),
    }),
    update: (id: string, changes: Partial<Omit<T, 'id'>>): QueuedWrite => ({
      collection,
      action: 'update',
      id,
      entry: changes,
      body: toRecord(changes),
    }),
    remove: (id: string): QueuedWrite => ({ collection, action: 'delete', id }),
  }
}

export const collections = {
  todos: defineCollection('todos', {
    fromRecord: todoFromRecord,
    toRecord: todoToRecord,
    onEvent: (action, todo, before) => {
      const me = getUserId()
      // Events can still arrive while the unsubscribe after sign-out runs
      if (me === null) return
      const after = action === 'delete' ? null : todo
      switch (liveClaimChange(before, after, me, toCalendarDay(new Date()))) {
        case 'add':
          addLiveClaim(todo.id)
          break
        // Otherwise a row would play the tape animation the next time it shows the todo
        case 'drop':
          dropLiveClaim(todo.id)
          break
        case 'keep':
          break
      }
    },
  }),
  todo_categories: defineCollection('todo_categories', {
    fromRecord: categoryFromRecord,
    toRecord: categoryToRecord,
  }),
  shopping_items: defineCollection('shopping_items', {
    fromRecord: shoppingItemFromRecord,
    toRecord: shoppingItemToRecord,
    fields: shoppingFields,
  }),
  bins: defineCollection('bins', { fromRecord: binFromRecord, toRecord: binToRecord }),
  bin_pickups: defineCollection('bin_pickups', {
    fromRecord: pickupFromRecord,
    toRecord: pickupToRecord,
  }),
  recurring_tasks: defineCollection('recurring_tasks', {
    fromRecord: recurringTaskFromRecord,
    toRecord: recurringTaskToRecord,
  }),
  projects: defineCollection('projects', {
    fromRecord: projectFromRecord,
    toRecord: projectToRecord,
    // While done, its older entries could leave the window
    onEvent: (_action, project, before) => {
      if (before?.status !== 'done' || project.status === 'done') return
      void queryClient.invalidateQueries({ queryKey: listKey('todos') })
      void queryClient.invalidateQueries({ queryKey: listKey('shopping_items') })
    },
  }),
  recurring_costs: defineCollection('recurring_costs', {
    fromRecord: recurringCostFromRecord,
    toRecord: recurringCostToRecord,
  }),
  users: defineCollection('users', { fromRecord: personFromRecord, toRecord: personToRecord }),
  rooms: defineCollection('rooms', { fromRecord: roomFromRecord, toRecord: roomToRecord }),
  floors: defineCollection('floors', { fromRecord: floorFromRecord, toRecord: floorToRecord }),
  thanks: defineCollection('thanks', { fromRecord: thanksFromRecord, toRecord: thanksToRecord }),
  settings: defineCollection('settings', {
    fromRecord: settingsFromRecord,
    toRecord: settingsToRecord,
  }),
} satisfies { [C in WriteCollection]: { collection: C } }
