import PocketBase, { BaseAuthStore, type SendOptions } from 'pocketbase'
import type { TypedPocketBase } from './pocketbase-types'

// Without a timeout a phone with no network waits forever. Realtime has its own
const REQUEST_TIMEOUT_MS = 10_000

function createClient(authStore?: BaseAuthStore) {
  const client = new PocketBase('/', authStore) as TypedPocketBase
  // The SDK cancels a pending request when an identical one follows
  client.autoCancellation(false)
  client.beforeSend = (url, options) => ({
    url,
    options: { ...options, signal: options.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
  })
  // The SDK clears on any 401, also on a late one of the last session after the next began
  client.autoClearAuthStore(false)
  client.afterSend = (response: Response, data: unknown, options?: SendOptions) => {
    const sentWith = new Headers(options?.headers).get('Authorization')
    if (response.status === 401 && sentWith === client.authStore.token) client.authStore.clear()
    return data
  }
  return client
}

export const pb = createClient()

// The id, not the record: authStore.record returns a new object per read and would loop
export const getUserId = () => (pb.authStore.isValid ? (pb.authStore.record?.id ?? null) : null)

// Its own store: the SDK saves or clears the answer there, before anyone can see it came late
export const sessionCheckClient = createClient(new BaseAuthStore())
