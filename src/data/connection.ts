import { useSyncExternalStore } from 'react'
import { ClientResponseError } from 'pocketbase'
import { pb } from './pocketbase'
import { createStore } from './store'

const PROBE_FIRST_MS = 2_000
const PROBE_LAST_MS = 30_000

const reachable = createStore(true)
let probeTimer: ReturnType<typeof setTimeout> | undefined
let probeDelay = PROBE_FIRST_MS
const backListeners = new Set<() => void>()

export function useServerReachable(): boolean {
  return useSyncExternalStore(reachable.subscribe, reachable.get)
}

// 429 from the rate limit and 502 to 504 from a proxy while PocketBase restarts count too, or the queue drops waiting writes
const unreachableStatuses = [0, 429, 502, 503, 504]

export function isUnreachableStatus(status: unknown): boolean {
  return typeof status === 'number' && unreachableStatuses.includes(status)
}

export function isUnreachable(error: unknown): boolean {
  return error instanceof ClientResponseError && isUnreachableStatus(error.status)
}

async function probe() {
  try {
    await pb.health.check()
    markReachable()
  } catch {
    probeTimer = setTimeout(() => void probe(), probeDelay)
    probeDelay = Math.min(probeDelay * 2, PROBE_LAST_MS)
  }
}

// Requests call this, the SDK does not report a lost server reliably
export function markUnreachable() {
  if (!reachable.get()) return
  reachable.set(false)
  probeTimer = setTimeout(() => void probe(), probeDelay)
}

export function markReachable(): boolean {
  clearTimeout(probeTimer)
  probeDelay = PROBE_FIRST_MS
  if (reachable.get()) return false
  reachable.set(true)
  for (const listener of backListeners) listener()
  return true
}

export function onReachableAgain(listener: () => void) {
  backListeners.add(listener)
  return () => backListeners.delete(listener)
}

export function rejectedField(error: unknown): string | null {
  if (!(error instanceof ClientResponseError) || error.status !== 400) return null
  const [field] = Object.keys(error.response['data'] ?? {})
  return field ?? null
}
