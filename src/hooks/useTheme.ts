import { useEffect, useSyncExternalStore } from 'react'
import { readStored, removeStored, writeStored } from '@/data/storage'
import { createStore } from '@/data/store'
import type { Theme } from '@/styles/themes'

// public/theme.js reads the same key and values before the first paint
const THEME_STORAGE_KEY = 'haeusle:theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function readSavedTheme(): Theme | null {
  const savedTheme = readStored(THEME_STORAGE_KEY)
  return savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : null
}

const savedTheme = createStore(readSavedTheme())

// A device switch never clears the stored choice, iOS switches every evening
function subscribeToDevice(listener: () => void) {
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

function readDeviceTheme(): Theme {
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export function useTheme() {
  const deviceTheme = useSyncExternalStore(subscribeToDevice, readDeviceTheme)
  const saved = useSyncExternalStore(savedTheme.subscribe, savedTheme.get)
  const theme = saved ?? deviceTheme

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    if (next === deviceTheme) {
      removeStored(THEME_STORAGE_KEY)
      savedTheme.set(null)
    } else {
      writeStored(THEME_STORAGE_KEY, next)
      savedTheme.set(next)
    }
  }

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    // The browser uses the first theme-color tag whose media matches
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      meta.media = meta.dataset.theme === theme ? 'all' : 'not all'
    }
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="color-scheme"]')) {
      meta.content = saved ?? 'light dark'
    }
  }, [theme, saved])

  return { theme, toggleTheme }
}
