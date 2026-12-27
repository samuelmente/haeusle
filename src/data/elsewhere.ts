import { useDeferredValue, useState, useSyncExternalStore } from 'react'
import { createStore } from './store'

const ownLists = new WeakSet<object>()

export function markOwnList(list: object | undefined) {
  if (list !== undefined) ownLists.add(list)
}

const holds = createStore(0)

// The change is saved at once, only its row waits in its place for its own animations
export function holdPlaces(settled: Promise<void>) {
  holds.set(holds.get() + 1)
  void settled.then(() => holds.set(holds.get() - 1))
}

// After a view transition React focuses what had the focus at its start, and takes it from a field typed into meanwhile. A deferred value starts one with every change, so it only ever gets own lists
// Takes the list as the query returns it, a filtered one is new on every render and renders forever
export function useDeferredHere<T extends object>(list: T): T {
  const held = useSyncExternalStore(holds.subscribe, holds.get) > 0
  const [shown, setShown] = useState(list)
  // The echo from PocketBase may replace the own list during the hold, the row still glides
  const [waiting, setWaiting] = useState(false)
  const own = waiting || ownLists.has(list)
  const kept = held && own && shown !== list
  if (kept !== waiting && (kept || shown === list)) setWaiting(kept)
  const [lastOwn, setLastOwn] = useState<T | null>(null)
  if (own && !kept && lastOwn !== list) setLastOwn(list)
  const deferredOwn = useDeferredValue(lastOwn)
  if (shown !== list && !kept && (!own || deferredOwn === list)) setShown(list)
  return shown
}
