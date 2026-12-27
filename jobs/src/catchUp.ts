import { addMinutes, startOfTomorrow } from 'date-fns'
import type { TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { oneAtATime } from './oneAtATime.ts'

const DAILY_AFTER_MIDNIGHT_MINUTES = 5

// Set again each night: a fixed 24 hours would slip by an hour when summer time changes
export function runEveryNight(run: () => Promise<void>, warn: (error: unknown) => void) {
  const next = addMinutes(startOfTomorrow(), DAILY_AFTER_MIDNIGHT_MINUTES)
  setTimeout(() => {
    runEveryNight(run, warn)
    void run().catch(warn)
  }, next.getTime() - Date.now())
}

export async function catchUp(
  pb: TypedPocketBase,
  run: () => Promise<void>,
  warn: (error: unknown) => void,
) {
  const start = oneAtATime(run, warn)
  runEveryNight(async () => start(), warn)
  await pb.realtime.subscribe('PB_CONNECT', start)
  // PB_CONNECT fires only when the connection opens, and watchLinks opens it first
  start()
}
