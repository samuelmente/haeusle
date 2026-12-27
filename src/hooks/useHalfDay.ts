import { useSyncExternalStore } from 'react'
import { format } from 'date-fns'
import { halfDayOf, nextHalfDay } from '@/lib/halfDay'
import { subscribeToTurns } from './clock'

function readHalfDay(): string {
  return format(halfDayOf(new Date()), "yyyy-MM-dd'T'HH:mm")
}

const subscribe = subscribeToTurns(() => nextHalfDay(new Date()))

export function useHalfDay(): string {
  return useSyncExternalStore(subscribe, readHalfDay)
}
