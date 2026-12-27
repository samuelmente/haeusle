import { parseISO } from 'date-fns'
import { useBins } from '@/data/bins'
import { binsCard } from '@/lib/bins/cardRows'
import { useHalfDay } from './useHalfDay'

export function useBinsCard() {
  const { bins, pickups } = useBins()
  return binsCard(pickups, bins, parseISO(useHalfDay()))
}
