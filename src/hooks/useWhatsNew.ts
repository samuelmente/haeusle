import { useEffect, useState } from 'react'
import { readStored, writeStored } from '@/data/storage'
import { changesSince } from '@/lib/changelog'

const SEEN_VERSION_STORAGE_KEY = 'haeusle:seen-version'

export function useWhatsNew() {
  const [seen, setSeen] = useState(() => readStored(SEEN_VERSION_STORAGE_KEY))
  const changes = changesSince(__RELEASE_NOTES__, seen, __APP_VERSION__)
  const hasNews = changes.groups.length > 0

  const done = () => {
    writeStored(SEEN_VERSION_STORAGE_KEY, __APP_VERSION__)
    setSeen(__APP_VERSION__)
  }

  // A new device starts at this version, and an update without points needs no card
  useEffect(() => {
    if (!hasNews && seen !== __APP_VERSION__) writeStored(SEEN_VERSION_STORAGE_KEY, __APP_VERSION__)
  }, [hasNews, seen])

  if (!hasNews) return null
  const { versions } = changes
  return {
    title: versions.length === 1 ? `Neu in ${versions.at(-1)}` : `Neu seit ${seen}`,
    detail:
      versions.length === 1
        ? 'Kam mit dem letzten Update'
        : `Aus den Versionen ${versions.slice(0, -1).join(', ')} und ${versions.at(-1)}`,
    groups: changes.groups,
    done,
  }
}
