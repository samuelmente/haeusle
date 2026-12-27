import type { CalendarDay } from '../calendarDay.ts'

export type Replacing = { id: string; replaces: string | null; start_date: CalendarDay }

export function runningCost(
  costs: readonly Replacing[],
  linked: string,
  today: CalendarDay,
): string {
  const next = costs.find((cost) => cost.replaces === linked && cost.start_date <= today)
  return next === undefined ? linked : runningCost(costs, next.id, today)
}
