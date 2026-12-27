import { createContext } from 'react'

// AppStart holds the intro. A dialog that opens by itself waits for it, or it would lie on top
export const IntroOpen = createContext(false)
