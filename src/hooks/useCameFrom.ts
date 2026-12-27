import { useLocation } from 'react-router'
import { isEntry } from '@/lib/entry'

export function useCameFrom(): string | null {
  const { state } = useLocation()
  return isEntry(state) && typeof state.from === 'string' ? state.from : null
}
