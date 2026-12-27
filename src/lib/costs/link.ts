import type { CalendarDay } from '@/lib/calendarDay'
import { yearlyAmount, type Cost, type CostCategory } from '@/lib/costs/month'
import type { Cents } from '@/lib/money'

export type ChoosableCost = { id: string; category: CostCategory; end_date: CalendarDay | null }

const runsFrom = (cost: { end_date: CalendarDay | null }, today: CalendarDay) =>
  cost.end_date === null || cost.end_date >= today

export function costChoices<T extends ChoosableCost>(
  costs: readonly T[],
  category: CostCategory,
  linked: string | null,
  today: CalendarDay,
): T[] {
  return costs.filter(
    (cost) => cost.id === linked || (cost.category === category && runsFrom(cost, today)),
  )
}

export function linkedYearlyAmount(
  costs: readonly ({ id: string } & Cost)[],
  linked: string | null,
  today: CalendarDay,
): Cents | null {
  const cost = costs.find((candidate) => candidate.id === linked)
  return cost !== undefined && cost.start_date <= today && runsFrom(cost, today)
    ? yearlyAmount(cost)
    : null
}
