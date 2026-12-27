import { addMinutes, startOfHour } from 'date-fns'
import { oneAtATime } from './oneAtATime.ts'

const QUARTER_MINUTES = 15

function nextQuarter(now: Date): Date {
  const hour = startOfHour(now)
  const passed = Math.floor((now.getTime() - hour.getTime()) / 60_000 / QUARTER_MINUTES)
  return addMinutes(hour, (passed + 1) * QUARTER_MINUTES)
}

function onQuarters(start: () => void) {
  const schedule = () => {
    setTimeout(
      () => {
        schedule()
        start()
      },
      nextQuarter(new Date()).getTime() - Date.now(),
    )
  }
  schedule()
}

// Runs at once, then on every quarter hour of the clock
export function everyQuarterHour(run: () => Promise<void>, warn: (error: unknown) => void) {
  const start = oneAtATime(run, warn)
  onQuarters(start)
  start()
}

// Runs on every quarter hour of the clock, not at once
export function fromNextQuarterHour(run: () => Promise<void>, warn: (error: unknown) => void) {
  onQuarters(oneAtATime(run, warn))
}
