import { useSyncExternalStore } from 'react'
import { ClientResponseError, getTokenPayload, type RecordModel } from 'pocketbase'
import { getUserId, pb, sessionCheckClient } from './pocketbase'
import { forgetLiveClaims } from './liveClaims'
import { dropPush } from './push'
import { dropCache, keepCache, queryClient, stopKeepingCache } from './queryClient'
import {
  discardWrites,
  forgetWrites,
  onSessionDoubted,
  resumeWrites,
  retryWrites,
} from './saveChange'

const subscribe = (onChange: () => void) => pb.authStore.onChange(onChange)

async function signIn(email: string, password: string) {
  await pb.collection('users').authWithPassword(email, password)
}

async function changePassword(oldPassword: string, password: string) {
  const users = pb.collection('users')
  const { id, email } = pb.authStore.record!
  await users.update(id, { oldPassword, password, passwordConfirm: password })
  // The new password ends every session, this one too, and PocketBase answers its old token with 401
  await users.authWithPassword(email as string, password, { headers: { Authorization: '' } })
}

// Without discard, changes that came in after the count wait for the same person to come back
export async function signOut(owner: string, { discard }: { discard: boolean }) {
  // Another tab may have signed someone else in meanwhile, that session stays
  const current = () => getUserId() === owner
  if (!current()) return
  // Needs the session, so before clearing it. A failure must not keep anyone signed in
  await dropPush().catch(() => {})
  if (!current()) return
  // Both stop what this session still has running before they wait, while it is surely still current
  const discarding = discard ? discardWrites(owner).catch(() => {}) : undefined
  await dropCache(owner)
  await discarding
  if (current()) pb.authStore.clear()
}

// The store reads localStorage on each access, so React sees only what onChange announced
let announced: string | null = null

export const signedInId = () => announced

export function useAuth() {
  const userId = useSyncExternalStore(subscribe, signedInId)
  return { signedIn: userId !== null, userId, signIn, signOut, changePassword }
}

// Keep the session when the server is unreachable, or every dead spot signs the person out
async function checkSession() {
  if (!pb.authStore.isValid) {
    // Every request with an expired token would get 401, clearing here saves that round trip
    if (pb.authStore.token !== '') pb.authStore.clear()
    return
  }
  const { token } = pb.authStore
  try {
    const answer = await sessionCheckClient
      .collection('users')
      .authRefresh<RecordModel>({ headers: { Authorization: token } })
    if (pb.authStore.token === token) pb.authStore.save(answer.token, answer.record)
  } catch (error) {
    const refused = error instanceof ClientResponseError && error.status === 401
    if (refused && pb.authStore.token === token) pb.authStore.clear()
  } finally {
    // The SDK saved the answer there too, and it would outlive the session
    sessionCheckClient.authStore.clear()
  }
}

// setTimeout fires at once beyond about 24.8 days
const LONGEST_WAIT_MS = 2 ** 31 - 1
let expiry: ReturnType<typeof setTimeout> | undefined

// The store does not announce an expired token, so without this the app stays signed in
function watchExpiry() {
  clearTimeout(expiry)
  if (!pb.authStore.isValid) return
  const { exp } = getTokenPayload(pb.authStore.token) as { exp: number }
  const wait = Math.min(exp * 1000 - Date.now(), LONGEST_WAIT_MS)
  expiry = setTimeout(() => (pb.authStore.isValid ? watchExpiry() : void checkSession()), wait)
}

export function startAuth(): Promise<void> {
  announced = getUserId()
  watchExpiry()
  pb.authStore.onChange(() => {
    watchExpiry()
    const userId = getUserId()
    // Signing in as someone else without a sign-out between ends the last session too
    const ended = userId === null || (announced !== null && userId !== announced)
    const began = userId !== null && userId !== announced
    announced = userId
    if (ended) {
      // Before clearing, or the empty client would be saved over the person's lists
      stopKeepingCache()
      queryClient.clear()
      forgetWrites()
      forgetLiveClaims()
    }
    if (began) {
      keepCache(userId)
      resumeWrites()
    }
    // A renewed token may be what paused writes waited for
    else if (userId !== null) retryWrites()
  })
  onSessionDoubted(() => void checkSession())
  const sessionCheck = checkSession()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void checkSession()
  })
  return sessionCheck
}
