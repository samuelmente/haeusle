import { useSyncExternalStore } from 'react'
import type { QueryKey } from '@tanstack/react-query'
import { ClientResponseError } from 'pocketbase'
import { applyRecordEvent } from '@/lib/recordEvent'
import { isEntry } from '@/lib/entry'
import {
  isUnreachable,
  isUnreachableStatus,
  markReachable,
  markUnreachable,
  onReachableAgain,
} from './connection'
import { markOwnList } from './elsewhere'
import { getUserId, pb } from './pocketbase'
import { queryClient, saveCacheNow } from './queryClient'
import { newRecordId } from './recordId'
import { createStore } from './store'
import { writeCollections, type QueuedWrite, type WriteCollection } from './queuedWrite'
import { appendGroup, discardGroups, readQueue, removeGroup, type WriteGroup } from './writeStore'

export function listKey(collection: WriteCollection) {
  return [collection]
}

// The groups of the person signed in: what IndexedDB holds, then what is still on its way there
const queue = createStore<readonly WriteGroup[]>([])
const unsaved = new Set<string>()
let queueGeneration = 0

function isCurrent(owner: string | null, generation: number) {
  return generation === queueGeneration && getUserId() === owner
}

// Tells later whether the session of now still runs, also after the same person signs in again
export function sessionNow() {
  const owner = getUserId()
  const generation = queueGeneration
  return () => isCurrent(owner, generation)
}

// IndexedDB could not be read, so nobody knows what waits on the device
const unknown = createStore(false)

const waitingWrites = () => queue.get().flatMap((group) => group.writes)

// null: the device cannot tell
export const getWaitingWrites = () => (unknown.get() ? null : waitingWrites().length)

function subscribeWaiting(onChange: () => void) {
  const stops = [queue.subscribe(onChange), unknown.subscribe(onChange)]
  return () => stops.forEach((stop) => stop())
}

export function useWaitingWrites(): number | null {
  return useSyncExternalStore(subscribeWaiting, getWaitingWrites)
}

// Other tabs only learn that something changed, IndexedDB says what
let channel: BroadcastChannel | undefined

// What IndexedDB holds, then what this tab is still putting there
function withUnsaved(saved: readonly WriteGroup[]) {
  const known = new Set(saved.map((group) => group.operation))
  const own = queue
    .get()
    .filter((group) => unsaved.has(group.operation) && !known.has(group.operation))
  return [...saved, ...own]
}

// Unreadable IndexedDB loses nothing. The sender, which every caller starts next, marks it unknown
async function reloadQueue(owner: string, generation: number) {
  // One snapshot: IndexedDB runs a later write only after this read, so it cannot hide it
  const saved = await readQueue(owner).catch(() => null)
  if (saved === null || !isCurrent(owner, generation)) return
  unknown.set(false)
  queue.set(withUnsaved(saved))
  layWaitingWrites()
}

function announce(owner: string) {
  channel?.postMessage(owner)
}

function applyWrite<T extends { id: string }>(list: readonly T[], write: QueuedWrite): T[] {
  switch (write.action) {
    case 'create':
      // A create resent after a lost response may already be in the fetched list
      return list.some((item) => item.id === write.id) ? [...list] : [...list, write.entry as T]
    case 'update':
      return list.map((item) => (item.id === write.id ? { ...item, ...write.entry } : item))
    case 'delete':
      return list.filter((item) => item.id !== write.id)
  }
}

export function withPendingWrites<T extends { id: string }>(
  collection: WriteCollection,
  list: readonly T[],
): T[] {
  return waitingWrites()
    .filter((write) => write.collection === collection)
    .reduce<T[]>((current, write) => applyWrite(current, write), [...list])
}

const changes = new Map<WriteCollection, number>()

// Lets a fetch tell that its answer may be older than what the cache already shows
export const changesTo = (collection: WriteCollection) => changes.get(collection) ?? 0

function changed(collection: WriteCollection) {
  changes.set(collection, changesTo(collection) + 1)
}

// Realtime was away and missed events, so any answer on its way may be older than the server
export function refetchMissed() {
  for (const collection of writeCollections) changed(collection)
  void queryClient.invalidateQueries()
}

// The realtime echo of one quick change must not undo the next
export function applyEvent<T extends { id: string }>(
  collection: WriteCollection,
  action: string,
  ...items: T[]
) {
  changed(collection)
  const queryKey = listKey(collection)
  queryClient.setQueryData<T[]>(queryKey, (current) =>
    current === undefined
      ? current
      : withPendingWrites(
          collection,
          items.reduce((list, item) => applyRecordEvent(list, action, item), current),
        ),
  )
  void refetchOvertaken(queryKey)
}

// A fetch started before the change lands with the older list, and invalidating alone lets a first one or one off screen run on
export async function refetchOvertaken(queryKey: QueryKey) {
  if (queryClient.isFetching({ queryKey }) === 0) return
  await queryClient.cancelQueries({ queryKey, exact: true })
  await queryClient.invalidateQueries({ queryKey })
}

// The stored cache can miss the writes still waiting
export function layWaitingWrites() {
  if (waitingWrites().length === 0) return
  for (const collection of writeCollections) {
    queryClient.setQueryData<{ id: string }[]>(listKey(collection), (current) =>
      current === undefined ? current : withPendingWrites(collection, current),
    )
  }
}

// A failure of something without a name only counts
const failures = createStore<{ count: number; names: readonly string[] } | null>(null)
export const getSaveFailures = failures.get
export const dismissSaveFailures = () => failures.set(null)

export function useSaveFailures() {
  return useSyncExternalStore(failures.subscribe, getSaveFailures)
}

// Groups the previous app version left on the device have no names
function addFailure({ names = [] }: WriteGroup) {
  const before = failures.get() ?? { count: 0, names: [] }
  failures.set({ count: before.count + 1, names: [...new Set([...before.names, ...names])] })
}

function cachedEntry(collection: WriteCollection, id: unknown) {
  return queryClient
    .getQueryData<{ id: string }[]>(listKey(collection))
    ?.find((entry) => entry.id === id)
}

// As the app showed it before the change, since a refused one goes back to that
function nameOf(write: QueuedWrite): string | undefined {
  const entry: object | undefined =
    write.action === 'create' ? write.entry : cachedEntry(write.collection, write.id)
  if (!isEntry(entry)) return undefined
  const named = write.collection === 'bin_pickups' ? cachedEntry('bins', entry.bin) : entry
  const { title, name } = (named ?? {}) as { title?: string; name?: string }
  return title ?? name
}

// A 401 inside a batch or a token that ran out unannounced does not end the session, only a check can
const sessionDoubts = new Set<() => void>()

export function onSessionDoubted(listener: () => void) {
  sessionDoubts.add(listener)
  return () => sessionDoubts.delete(listener)
}

// paused: the session ended, the writes wait for the same person to sign in again. later: PocketBase
// failed with 500, which says nothing about the write
type Outcome = 'saved' | 'refused' | 'unreachable' | 'paused' | 'later'

// Not the SDK types: their union may return a promise, but a batch only registers the request
type Records = {
  create(body: Record<string, unknown>): unknown
  update(id: string, body?: Record<string, unknown>): unknown
  delete(id: string): unknown
}

function request(records: Records, write: QueuedWrite) {
  if (write.action === 'create') return records.create({ ...write.body, id: write.id })
  if (write.action === 'update') return records.update(write.id, write.body)
  return records.delete(write.id)
}

// Already saved, only the response got lost
function isTakenId(write: QueuedWrite, data: unknown) {
  return (
    write.action === 'create' &&
    isEntry(data) &&
    isEntry(data.id) &&
    data.id.code === 'validation_not_unique'
  )
}

// Gone already, through an earlier attempt or another person
function isGone(write: QueuedWrite | undefined, status: unknown) {
  return write?.action === 'delete' && status === 404
}

async function sendOne(write: QueuedWrite): Promise<Outcome> {
  try {
    await request(pb.collection(write.collection), write)
    return 'saved'
  } catch (error) {
    if (isUnreachable(error)) return 'unreachable'
    if (!(error instanceof ClientResponseError)) return 'refused'
    if (error.status === 401) return 'paused'
    if (error.status === 500) return 'later'
    if (isTakenId(write, error.response.data)) return 'saved'
    if (isGone(write, error.status)) return 'saved'
    return 'refused'
  }
}

async function sendBatch(
  writes: readonly QueuedWrite[],
  owner: string,
  generation: number,
): Promise<Outcome | undefined> {
  if (!isCurrent(owner, generation)) return
  const batch = pb.createBatch()
  for (const write of writes) request(batch.collection(write.collection), write)
  try {
    await batch.send()
    return 'saved'
  } catch (error) {
    if (isUnreachable(error)) return 'unreachable'
    if (!(error instanceof ClientResponseError)) return 'refused'
    if (error.status === 401) return 'paused'
    const requests: unknown = error.response.data?.requests
    const failed = (isEntry(requests) ? Object.entries(requests) : []).flatMap(([index, entry]) =>
      isEntry(entry) && isEntry(entry.response)
        ? [{ write: writes[Number(index)], response: entry.response }]
        : [],
    )
    // Rate limits apply to each request inside, and their 429 arrives wrapped in a 400
    if (failed.some(({ response }) => isUnreachableStatus(response.status))) return 'unreachable'
    if (error.status === 500 || failed.some(({ response }) => response.status === 500))
      return 'later'
    if (failed.some(({ response }) => response.status === 401)) {
      // A late answer of an ended session says nothing about the next one
      if (isCurrent(owner, generation)) for (const listener of sessionDoubts) listener()
      return 'paused'
    }
    // One transaction: nothing landed, so the rest goes again without the delete
    const gone = failed.find(({ write, response }) => isGone(write, response.status))?.write
    if (gone !== undefined) {
      const rest = writes.filter((write) => write !== gone)
      return rest.length === 0 ? 'saved' : sendBatch(rest, owner, generation)
    }
    // A taken id does not prove the rest of the batch landed
    return 'refused'
  }
}

const LATER_FIRST_MS = 2_000
const LATER_LAST_MS = 60_000
let laterDelay = LATER_FIRST_MS
let laterTimer: ReturnType<typeof setTimeout> | undefined

function sendLater() {
  clearTimeout(laterTimer)
  laterTimer = setTimeout(retryWrites, laterDelay)
  laterDelay = Math.min(laterDelay * 2, LATER_LAST_MS)
}

async function sendGroup(group: WriteGroup, owner: string, generation: number) {
  const [first] = group.writes
  return group.writes.length === 1 && first !== undefined
    ? sendOne(first)
    : sendBatch(group.writes, owner, generation)
}

// Strictly in order, or an update could reach PocketBase before its create. Fresh from
// IndexedDB each time, since another tab may have added or sent groups meanwhile
async function sendWaiting(
  owner: string,
  generation: number,
): Promise<'sent' | 'waiting' | 'stale'> {
  while (isCurrent(owner, generation)) {
    const groups = await readQueue(owner)
    if (!isCurrent(owner, generation)) return 'stale'
    const [group] = groups
    if (group === undefined) return 'sent'
    const { token } = pb.authStore
    const outcome = await sendGroup(group, owner, generation)
    if (!isCurrent(owner, generation) || outcome === undefined) return 'stale'
    // A renewal while it was on its way: the session is fine, the new token goes on
    if (outcome === 'paused' && pb.authStore.token !== token) continue
    if (outcome === 'paused') return 'waiting'
    if (outcome === 'unreachable') {
      markUnreachable()
      return 'waiting'
    }
    if (outcome === 'later') {
      sendLater()
      return 'waiting'
    }
    laterDelay = LATER_FIRST_MS
    markReachable()
    if (outcome === 'saved') {
      // Until the stored lists have the change, a reload can only get it from the queue
      await saveCacheNow()
      if (!isCurrent(owner, generation)) return 'stale'
    }
    await removeGroup(group.operation)
    // IndexedDB changed for every tab, but this answer belongs to the session that sent it
    announce(owner)
    if (!isCurrent(owner, generation)) return 'stale'
    queue.set(queue.get().filter((waiting) => waiting.operation !== group.operation))
    const refused = outcome === 'refused'
    if (refused) addFailure(group)
    for (const collection of new Set(group.writes.map((write) => write.collection))) {
      changed(collection)
      const queryKey = listKey(collection)
      // A fetch started earlier may have been answered before this write landed
      if (queryClient.isFetching({ queryKey }) > 0) void refetchOvertaken(queryKey)
      else if (refused) void queryClient.invalidateQueries({ queryKey })
    }
  }
  return 'stale'
}

let draining = false
let drainCalls = 0

// One sender per person across all tabs. Each tab waits for the lock at most once
async function drain() {
  drainCalls++
  if (draining) return
  draining = true
  let result: Awaited<ReturnType<typeof sendWaiting>> | 'failed' = 'sent'
  let handled = 0
  do {
    handled = drainCalls
    const owner = getUserId()
    if (owner === null) break
    const generation = queueGeneration
    if (unknown.get()) await reloadQueue(owner, generation)
    result = await navigator.locks
      .request(`haeusle-writes:${owner}`, () => sendWaiting(owner, generation))
      .catch(() => (isCurrent(owner, generation) ? ('failed' as const) : ('stale' as const)))
    // IndexedDB failed: the groups stay there for the next try
    if (result === 'failed') unknown.set(true)
    // A new session may have its own writes waiting
  } while (result === 'stale' || (result === 'sent' && handled !== drainCalls))
  draining = false
}

export function retryWrites() {
  void drain()
}

function invalidateLists(writes: readonly QueuedWrite[]) {
  for (const collection of new Set(writes.map((write) => write.collection))) {
    void queryClient.invalidateQueries({ queryKey: listKey(collection) })
  }
}

// What puts an entry back as it was before the write, whatever changed around it since
function undoFor(list: readonly { id: string }[], write: QueuedWrite) {
  const before = list.find((item) => item.id === write.id)
  return <T extends { id: string }>(current: readonly T[]): T[] => {
    if (write.action === 'create')
      return before === undefined ? current.filter((item) => item.id !== write.id) : [...current]
    if (before === undefined) return [...current]
    if (write.action === 'delete')
      return current.some((item) => item.id === write.id) ? [...current] : [...current, before as T]
    const fields = Object.fromEntries(
      Object.keys(write.entry).map((key) => [key, (before as Record<string, unknown>)[key]]),
    )
    return current.map((item) => (item.id === write.id ? { ...item, ...fields } : item))
  }
}

export function saveChanges(changes: readonly QueuedWrite[]) {
  const owner = getUserId()
  // A token that ran out while its timer slept: the check ends the session instead of a silent loss
  if (owner === null) {
    for (const listener of sessionDoubts) listener()
    return
  }
  const names = changes
    .map(nameOf)
    .filter((name): name is string => name !== undefined && name !== '')
  const undo: { collection: WriteCollection; undo: ReturnType<typeof undoFor> }[] = []
  for (const write of changes) {
    queryClient.setQueryData<{ id: string }[]>(listKey(write.collection), (current) => {
      if (current === undefined) return current
      undo.unshift({ collection: write.collection, undo: undoFor(current, write) })
      return applyWrite(current, write)
    })
    markOwnList(queryClient.getQueryData(listKey(write.collection)))
  }
  const group = { operation: newRecordId(), names, writes: [...changes] }
  const generation = queueGeneration
  unsaved.add(group.operation)
  queue.set([...queue.get(), group])
  appendGroup(owner, group).then(
    () => {
      unsaved.delete(group.operation)
      announce(owner)
      if (isCurrent(owner, generation)) void drain()
    },
    () => {
      unsaved.delete(group.operation)
      if (!isCurrent(owner, generation)) return
      // Not on the device, so it is not waiting either. Without a connection a refetch would fail
      queue.set(queue.get().filter((waiting) => waiting !== group))
      for (const { collection, undo: back } of undo) {
        queryClient.setQueryData<{ id: string }[]>(listKey(collection), (current) =>
          current === undefined ? current : withPendingWrites(collection, back(current)),
        )
      }
      addFailure(group)
      invalidateLists(group.writes)
    },
  )
}

// The session ended: the writes stay in IndexedDB for the same person, but nothing more goes out
export function forgetWrites() {
  queueGeneration++
  clearTimeout(laterTimer)
  laterDelay = LATER_FIRST_MS
  unknown.set(false)
  unsaved.clear()
  queue.set([])
  failures.set(null)
}

// Signing out on purpose: everything of this person. The caller checks who is signed in first
export async function discardWrites(owner: string) {
  forgetWrites()
  await discardGroups(owner)
  announce(owner)
}

// What signing out would throw away, fresh from IndexedDB so other tabs count. null: unreadable
export async function waitingOnDevice(owner: string): Promise<number | null> {
  // IndexedDB runs this read after every write this tab started before
  try {
    return (await readQueue(owner)).flatMap((group) => group.writes).length
  } catch {
    return null
  }
}

// A session began: its person's writes may still be waiting from before
export function resumeWrites() {
  const owner = getUserId()
  if (owner === null) return
  void reloadQueue(owner, queueGeneration)
  retryWrites()
}

export async function startQueue() {
  const owner = getUserId()
  if (owner !== null) await reloadQueue(owner, queueGeneration)
  channel = new BroadcastChannel('haeusle-writes')
  channel.onmessage = ({ data }) => {
    const current = getUserId()
    if (current === null || data !== current) return
    void reloadQueue(current, queueGeneration)
    retryWrites()
  }
  onReachableAgain(retryWrites)
  retryWrites()
}
