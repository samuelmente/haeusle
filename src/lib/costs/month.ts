import {
  addCalendarDays,
  calendarDay,
  monthName,
  shiftMonth,
  type CalendarDay,
  type Month,
} from '@/lib/calendarDay'
import { cents, type Cents } from '@/lib/money'

export const costCategories = [
  'loan',
  'energy',
  'insurance',
  'taxes',
  'waste',
  'maintenance',
  'other',
] as const

export type CostCategory = (typeof costCategories)[number]

export type CostInterval = 'monthly' | 'quarterly' | 'half_yearly' | 'yearly'

export type Cost = {
  category: CostCategory
  amount: Cents
  interval: CostInterval
  due_month: number | null
  start_date: CalendarDay
  end_date: CalendarDay | null
}

function lastDay(month: Month): CalendarDay {
  return addCalendarDays(calendarDay(`${shiftMonth(month, 1)}-01`), -1)
}

// A new amount from mid-month would otherwise count twice in that month
function runsAtEndOf(cost: Cost, month: Month): boolean {
  const day = lastDay(month)
  return cost.start_date <= day && (cost.end_date === null || cost.end_date >= day)
}

const intervalMonths = {
  monthly: 1,
  quarterly: 3,
  half_yearly: 6,
  yearly: 12,
} as const satisfies Record<CostInterval, number>

export function isDue(cost: Cost, month: Month): boolean {
  const sinceDueMonth = Number(month.slice(5, 7)) - (cost.due_month ?? 1)
  return sinceDueMonth % intervalMonths[cost.interval] === 0 && runsAtEndOf(cost, month)
}

export function monthlyShare(cost: Cost): Cents {
  return cents(cost.amount / intervalMonths[cost.interval])
}

export function yearlyAmount(cost: Cost): Cents {
  return cents((cost.amount * 12) / intervalMonths[cost.interval])
}

export function costsByCategory<C extends Cost>(costs: readonly C[], month: Month) {
  const due = costs.filter((cost) => isDue(cost, month))
  return costCategories
    .map((category) => {
      const inCategory = due
        .filter((cost) => cost.category === category)
        .toSorted((a, b) => b.amount - a.amount)
      return {
        category,
        amount: cents(inCategory.reduce((sum, cost) => sum + cost.amount, 0)),
        costs: inCategory,
      }
    })
    .filter(({ amount }) => amount > 0)
}

const totalOf = (categories: readonly { amount: Cents }[]): Cents =>
  cents(categories.reduce((sum, { amount }) => sum + amount, 0))

function direction(difference: number): 'more' | 'less' | 'same' {
  if (difference > 0) return 'more'
  if (difference < 0) return 'less'
  return 'same'
}

export function monthCosts<C extends Cost>(costs: readonly C[], month: Month) {
  const categories = costsByCategory(costs, month)
  const total = totalOf(categories)
  const before = shiftMonth(month, -1)
  const totalBefore = totalOf(costsByCategory(costs, before))
  const difference = total - totalBefore
  return {
    month: monthName(month),
    total,
    categories: categories.toSorted((a, b) => b.amount - a.amount),
    change:
      totalBefore === 0
        ? null
        : {
            amount: cents(Math.abs(difference)),
            direction: direction(difference),
            month: monthName(before),
          },
  }
}

export type MonthCosts<C extends Cost = Cost> = ReturnType<typeof monthCosts<C>>
