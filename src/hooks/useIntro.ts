import { useSyncExternalStore } from 'react'
import type { ScenePace } from '@/components/blocks/HouseScene/HouseScene.variants'
import { readStored, removeStored, writeStored } from '@/data/storage'
import { createStore } from '@/data/store'

const INTRO_STORAGE_KEY = 'haeusle:intro'

function readSavedPace(): ScenePace | null {
  const saved = readStored(INTRO_STORAGE_KEY)
  return saved === 'full' || saved === 'short' ? saved : null
}

const savedPace = createStore(readSavedPace())

function setIntroPace(pace: ScenePace | null) {
  if (pace === null) removeStored(INTRO_STORAGE_KEY)
  else writeStored(INTRO_STORAGE_KEY, pace)
  savedPace.set(pace)
}

// Without a pace there is no intro
export function useIntro() {
  const introPace = useSyncExternalStore(savedPace.subscribe, savedPace.get)
  return { introPace, setIntroPace }
}
