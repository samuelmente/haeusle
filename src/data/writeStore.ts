import type { QueuedWrite } from './queuedWrite'

const DATABASE = 'haeusle-writes'
const GROUPS = 'groups'

export type WriteGroup = {
  operation: string
  names?: readonly string[]
  writes: readonly QueuedWrite[]
}

let connection: Promise<IDBDatabase> | undefined

function database(): Promise<IDBDatabase> {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1)
    request.onupgradeneeded = () => {
      const groups = request.result.createObjectStore(GROUPS, { autoIncrement: true })
      groups.createIndex('owner', 'owner')
      groups.createIndex('operation', 'operation', { unique: true })
    }
    request.onsuccess = () => {
      const db = request.result
      // iOS closes it in the background, and a newer app version waits until every tab lets go
      db.onclose = () => (connection = undefined)
      db.onversionchange = () => {
        db.close()
        connection = undefined
      }
      resolve(db)
    }
    request.onerror = () => reject(request.error)
  })
  // Blocked site data may be allowed by the next try
  connection.catch(() => (connection = undefined))
  return connection
}

// Only a completed transaction is on disk, a request's success is not. A failed request aborts it
function completed(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () =>
      reject(transaction.error ?? new DOMException('Aborted', 'AbortError'))
  })
}

export async function appendGroup(
  owner: string,
  { operation, names, writes }: WriteGroup,
): Promise<void> {
  const transaction = (await database()).transaction(GROUPS, 'readwrite')
  // Only the previous app version reads format, without it that one holds the group back
  transaction.objectStore(GROUPS).add({ format: 1, owner, operation, names, writes })
  // At once rather than after this task: a reload right after the change would abort it
  transaction.commit()
  await completed(transaction)
}

export async function readQueue(owner: string): Promise<WriteGroup[]> {
  const transaction = (await database()).transaction(GROUPS)
  const own = transaction.objectStore(GROUPS).index('owner').getAll(owner)
  await completed(transaction)
  return own.result as WriteGroup[]
}

export async function removeGroup(operation: string): Promise<void> {
  const transaction = (await database()).transaction(GROUPS, 'readwrite')
  const groups = transaction.objectStore(GROUPS)
  const key = groups.index('operation').getKey(operation)
  key.onsuccess = () => {
    if (key.result !== undefined) groups.delete(key.result)
  }
  await completed(transaction)
}

export async function discardGroups(owner: string): Promise<void> {
  const transaction = (await database()).transaction(GROUPS, 'readwrite')
  const groups = transaction.objectStore(GROUPS)
  const keys = groups.index('owner').getAllKeys(owner)
  keys.onsuccess = () => {
    for (const key of keys.result) groups.delete(key)
  }
  await completed(transaction)
}
