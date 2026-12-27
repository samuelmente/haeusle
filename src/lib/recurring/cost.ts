import type { CalendarDay } from '@/lib/calendarDay'
import { linkedYearlyAmount } from '@/lib/costs/link'
import type { Cost } from '@/lib/costs/month'
import { cents, type Cents } from '@/lib/money'

type CostedTask = {
  interval_months: number
  cost: Cents | null
  paused: boolean
  recurring_cost: string | null
}

export function taskCost(
  task: Pick<CostedTask, 'cost' | 'recurring_cost'>,
  costs: readonly ({ id: string } & Cost)[],
  today: CalendarDay,
): { amount: Cents; per: 'round' | 'year' } | null {
  if (task.recurring_cost === null) {
    return task.cost === null ? null : { amount: task.cost, per: 'round' }
  }
  const amount = linkedYearlyAmount(costs, task.recurring_cost, today)
  return amount === null ? null : { amount, per: 'year' }
}

export function yearlyCost(
  tasks: readonly CostedTask[],
  costs: readonly ({ id: string } & Cost)[],
  today: CalendarDay,
): Cents {
  const active = tasks.filter((task) => !task.paused)
  const own = active.reduce((sum, task) => sum + ((task.cost ?? 0) * 12) / task.interval_months, 0)
  const linked = [...new Set(active.map((task) => task.recurring_cost))].reduce<number>(
    (sum, id) => sum + (linkedYearlyAmount(costs, id, today) ?? 0),
    0,
  )
  return cents(own + linked)
}
