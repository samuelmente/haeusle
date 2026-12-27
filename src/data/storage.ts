// Every call throws when site data is blocked
function withStorage<T>(action: () => T, fallback: T): T {
  try {
    return action()
  } catch {
    return fallback
  }
}

export function readStored(key: string): string | null {
  return withStorage(() => localStorage.getItem(key), null)
}

export function readStoredJson(key: string): unknown {
  return withStorage(() => JSON.parse(localStorage.getItem(key) ?? 'null'), null)
}

export function writeStored(key: string, value: string): void {
  withStorage(() => localStorage.setItem(key, value), undefined)
}

export function removeStored(key: string): void {
  withStorage(() => localStorage.removeItem(key), undefined)
}
