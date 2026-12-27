import { useSyncExternalStore } from 'react'

let openedAt = Date.now()
const listeners = new Set<() => void>()

// Registered at import, so a return to the app counts on every page, not only where the hook runs
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return
  openedAt = Date.now()
  listeners.forEach((listener) => listener())
})

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange)
  return () => listeners.delete(onChange)
}

export function useOpenedAt(): number {
  return useSyncExternalStore(subscribe, () => openedAt)
}
