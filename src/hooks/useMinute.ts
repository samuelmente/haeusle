import { useSyncExternalStore } from 'react'
import { addMinutes, format, startOfMinute } from 'date-fns'
import { subscribeToTurns } from './clock'

function readMinute(): string {
  return format(new Date(), "yyyy-MM-dd'T'HH:mm")
}

const subscribe = subscribeToTurns(() => addMinutes(startOfMinute(new Date()), 1))

export function useMinute(): string {
  return useSyncExternalStore(subscribe, readMinute)
}
