import { useState, type FocusEvent, type KeyboardEvent } from 'react'

type FieldElement = HTMLInputElement | HTMLTextAreaElement

export function cleanText(text: string, lines: 'single' | 'multi') {
  if (lines === 'single') return text.replace(/\s+/g, ' ').trim()
  return text
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

// The key resets the field on outside changes to value, never while someone is typing
export function useCommitField(
  value: string,
  onCommit: (text: string) => boolean | void,
  lines: 'single' | 'multi' = 'single',
) {
  const [editFrom, setEditFrom] = useState<string | null>(null)
  const start = editFrom ?? value

  return {
    key: start,
    fieldProps: {
      defaultValue: start,
      onFocus: () => setEditFrom(value),
      onKeyDown: (event: KeyboardEvent<FieldElement>) => {
        if (event.key === 'Enter' && lines === 'single') {
          event.preventDefault()
          event.currentTarget.blur()
        }
        if (event.key === 'Escape') {
          event.currentTarget.value = start
          event.currentTarget.blur()
        }
      },
      onBlur: (event: FocusEvent<FieldElement>) => {
        setEditFrom(null)
        const text = cleanText(event.currentTarget.value, lines)
        const kept = text !== start && onCommit(text) === false
        if (!kept) event.currentTarget.value = value
      },
    },
  }
}
