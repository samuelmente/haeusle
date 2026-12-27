import { useEffect, useState } from 'react'
import { readStored, writeStored } from '@/data/storage'

const HIDDEN_AT_STORAGE_KEY = 'haeusle:hidden-at'
const BREAK_MS = 15 * 60 * 1000

function readHiddenAt(): number | null {
  const hiddenAt = Number(readStored(HIDDEN_AT_STORAGE_KEY))
  return hiddenAt > 0 ? hiddenAt : null
}

// iOS reloads a home screen app it evicted from memory, so a quick switch can look like a start
export function useFreshStart(): boolean {
  const [fresh] = useState(() => {
    const hiddenAt = readHiddenAt()
    return hiddenAt === null || Date.now() - hiddenAt >= BREAK_MS
  })

  useEffect(() => {
    const remember = () => {
      if (document.visibilityState === 'hidden')
        writeStored(HIDDEN_AT_STORAGE_KEY, String(Date.now()))
    }
    document.addEventListener('visibilitychange', remember)
    return () => document.removeEventListener('visibilitychange', remember)
  }, [])

  return fresh
}
