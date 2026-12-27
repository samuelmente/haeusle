import { useState } from 'react'
import {
  addShortcut,
  readShortcuts,
  removeShortcut,
  type Shortcut,
  type ShortcutKey,
} from '@/data/shortcuts'
import { useReadAgain } from './useReadAgain'

export function useShortcuts() {
  const [added, setAdded] = useState<ShortcutKey | null>(null)
  const {
    data: shortcuts,
    busy,
    problem,
    run,
  } = useReadAgain(readShortcuts, 'Die Kurzbefehle ließen sich nicht laden.')

  return {
    shortcuts,
    added,
    busy,
    problem,
    add: (name: string) =>
      run('Anlegen ging nicht. Bitte noch einmal versuchen.', async () =>
        setAdded(await addShortcut(name)),
      ),
    remove: (shortcut: Shortcut) =>
      run('Entfernen ging nicht. Bitte noch einmal versuchen.', () => removeShortcut(shortcut)),
    hideKey: () => setAdded(null),
  }
}
