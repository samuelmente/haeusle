import { useEffect, useSyncExternalStore } from 'react'
import { readStoredJson, writeStored } from '@/data/storage'
import { createStore } from '@/data/store'
import { useToday } from '@/hooks/useToday'
import { month } from '@/lib/calendarDay'
import { isEntry } from '@/lib/entry'
import { winterSetting, type WinterSetting } from '@/lib/winter'

const WINTER_STORAGE_KEY = 'haeusle:winter'
const WINTER_FAVICON = '/favicon-winter-32.png'

function readSavedWinter(): WinterSetting | null {
  const saved = readStoredJson(WINTER_STORAGE_KEY)
  return isEntry(saved) && typeof saved.on === 'boolean' && typeof saved.autoSwitchedIn === 'string'
    ? { on: saved.on, autoSwitchedIn: month(saved.autoSwitchedIn) }
    : null
}

const savedWinter = createStore(readSavedWinter())

export function useWinter() {
  const today = useToday()
  const saved = useSyncExternalStore(savedWinter.subscribe, savedWinter.get)
  const setting = winterSetting(saved, today)

  const setWinter = (on: boolean) => {
    const next = { on, autoSwitchedIn: setting.autoSwitchedIn }
    writeStored(WINTER_STORAGE_KEY, JSON.stringify(next))
    savedWinter.set(next)
  }

  useEffect(() => {
    // index.html keeps each link's default icon in data-href
    for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]')) {
      link.href = setting.on ? WINTER_FAVICON : (link.dataset.href ?? link.href)
    }
  }, [setting.on])

  return { winter: setting.on, setWinter }
}
