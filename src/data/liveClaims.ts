import { useSyncExternalStore } from 'react'
import { createStore } from './store'

// Lives outside the row, which remounts when it moves to another group
const ids = createStore<ReadonlySet<string>>(new Set())

export function addLiveClaim(id: string) {
  if (!ids.get().has(id)) ids.set(new Set(ids.get()).add(id))
}

export function dropLiveClaim(id: string) {
  if (!ids.get().has(id)) return
  const next = new Set(ids.get())
  next.delete(id)
  ids.set(next)
}

export function forgetLiveClaims() {
  ids.set(new Set())
}

export function useLiveClaims() {
  return useSyncExternalStore(ids.subscribe, ids.get)
}
