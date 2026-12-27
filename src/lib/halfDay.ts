import { addDays, setHours, startOfDay } from 'date-fns'

// addHours counts real hours and misses noon on the days the clocks change

export function halfDayOf(date: Date): Date {
  return setHours(startOfDay(date), date.getHours() < 12 ? 0 : 12)
}

export function nextHalfDay(date: Date): Date {
  const day = startOfDay(date)
  return date.getHours() < 12 ? setHours(day, 12) : addDays(day, 1)
}
