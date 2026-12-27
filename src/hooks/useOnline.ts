import { useSyncExternalStore } from 'react'

function subscribe(listener: () => void) {
  window.addEventListener('online', listener)
  window.addEventListener('offline', listener)
  return () => {
    window.removeEventListener('online', listener)
    window.removeEventListener('offline', listener)
  }
}

// Only the device's network, not the server, see connection.ts
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, () => navigator.onLine)
}
