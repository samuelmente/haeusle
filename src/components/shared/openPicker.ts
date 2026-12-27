import type { MouseEvent } from 'react'

// Desktop browsers only open the picker of a date or time field from its icon
export function openPicker(event: MouseEvent<HTMLInputElement>) {
  try {
    event.currentTarget.showPicker()
  } catch {
    // Throws in a cross-origin frame, where the field stays usable without it
  }
}
