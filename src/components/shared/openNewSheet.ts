import { createContext } from 'react'

export type NewSheetAction = 'todo' | 'shopping' | 'project'

// AppLayout holds the one sheet, pages open it through this
export const OpenNewSheet = createContext<(action: NewSheetAction | null) => void>(() => {
  throw new Error('OpenNewSheet is only provided inside AppLayout')
})
