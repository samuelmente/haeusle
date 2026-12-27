import { notifyManager, type Query, QueryCache, QueryClient } from '@tanstack/react-query'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import {
  persistQueryClientRestore,
  persistQueryClientSave,
  persistQueryClientSubscribe,
} from '@tanstack/query-persist-client-core'
import { del, get, set } from 'idb-keyval'
import { isUnreachable, markReachable, markUnreachable } from './connection'
import { getUserId } from './pocketbase'

const CACHE_KEY = 'haeusle:query-cache'
const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000
// Bump it when the shape of a persisted query changes
const CACHE_VERSION = '18'

// React puts a tapped input back to its old state at once, a timeout would show that state for a moment
notifyManager.setScheduler(queueMicrotask)

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onSuccess: markReachable,
    onError: (error) => {
      if (isUnreachable(error)) markUnreachable()
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      refetchOnWindowFocus: 'always',
      refetchOnReconnect: 'always',
      retry: (failures, error) => !isUnreachable(error) && failures < 3,
      // Matches the persisted cache's max age, or lists not on screen are missing at the next start
      gcTime: CACHE_MAX_AGE,
    },
  },
})

// Blocked site data can throw here, and nothing is lost when the lists cannot be removed
async function removeLists(key: string) {
  try {
    await del(key)
  } catch {
    // Nothing to do, the server has the lists
  }
}

const keyFor = (owner: string) => `${CACHE_KEY}:${owner}`

// Saves wait up to a second, one from an ended session must not land, even for the same person
let runs = 0
let saving: { owner: string; run: number } | undefined

// Each person keeps their own lists, so a late save never lands in another person's
const persisterFor = (owner: string, run = 0) =>
  createAsyncStoragePersister({
    storage: {
      getItem: get,
      setItem: async (key, value) => {
        if (saving?.run === run) await set(key, value)
      },
      removeItem: removeLists,
    },
    key: keyFor(owner),
  })

// Its own persister each time, so the first save through it runs at once
const saveOptions = ({ owner, run }: { owner: string; run: number }) => ({
  queryClient,
  persister: persisterFor(owner, run),
  buster: CACHE_VERSION,
  // A refresh that failed without network marks the list as error but keeps its data
  dehydrateOptions: { shouldDehydrateQuery: (query: Query) => query.state.data !== undefined },
})

let stopSaving: (() => void) | undefined

export function keepCache(owner: string) {
  stopSaving?.()
  saving = { owner, run: ++runs }
  stopSaving = persistQueryClientSubscribe(saveOptions(saving))
}

// Never throws, the persister swallows errors. A throttled save still to come writes the same lists or newer ones
export async function saveCacheNow() {
  if (saving !== undefined) await persistQueryClientSave(saveOptions(saving))
}

// The session ended: what is stored stays for the same person, nothing new is saved
export function stopKeepingCache() {
  stopSaving?.()
  stopSaving = undefined
  saving = undefined
}

export async function dropCache(owner: string) {
  // The next person's lists may be saving by now
  if (saving?.owner === owner) stopKeepingCache()
  await persisterFor(owner).removeClient()
}

export async function restoreCache(): Promise<boolean> {
  const owner = getUserId()
  if (owner === null) return false
  const persister = persisterFor(owner)
  // Checked before the lists go into the client, which may hold the next person's by then
  const restoreClient = async () => {
    const stored = await persister.restoreClient()
    return getUserId() === owner && saving === undefined ? stored : undefined
  }
  const options = { queryClient, persister: { ...persister, restoreClient }, buster: CACHE_VERSION }
  // A broken or outdated cache means a normal start
  await persistQueryClientRestore({ ...options, maxAge: CACHE_MAX_AGE }).catch(() => {})
  if (getUserId() !== owner || saving !== undefined) return false
  keepCache(owner)
  return queryClient.getQueryCache().getAll().length > 0
}
