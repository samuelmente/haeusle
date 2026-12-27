import { byDay, nullsLast } from '@/lib/compare'
import { shortDay, type CalendarDay } from '@/lib/calendarDay'
import { cents, type Cents } from '@/lib/money'
import type { PaletteTone } from '@/styles/tones'
import {
  costCategories,
  monthlyShare,
  type Cost,
  type CostCategory,
  type CostInterval,
} from './month'

const sum = (costs: readonly Cost[]): Cents =>
  cents(costs.reduce((total, cost) => total + monthlyShare(cost), 0))

export function costGroups<C extends Cost>(costs: readonly C[], today: CalendarDay) {
  const current = costs.filter((cost) => cost.end_date === null || cost.end_date >= today)
  const running = current.filter((cost) => cost.start_date <= today)
  const groups = costCategories.flatMap((category) => {
    const inCategory = current.filter((cost) => cost.category === category)
    const [firstStart] = inCategory.map((cost) => cost.start_date).toSorted(byDay)
    if (firstStart === undefined) return []
    const runningHere = inCategory.filter((cost) => running.includes(cost))
    return {
      category,
      costs: inCategory.toSorted((a, b) => monthlyShare(b) - monthlyShare(a)),
      monthly: sum(runningHere),
      from: runningHere.length > 0 ? null : `ab\u00a0${shortDay(firstStart, today)}`,
    }
  })
  const ended = costs
    .filter((cost) => !current.includes(cost))
    .toSorted((a, b) => nullsLast(b.end_date, a.end_date, byDay))
  return { groups, ended, monthly: sum(running), running: running.length }
}

const perInterval = {
  monthly: null,
  quarterly: 'im Quartal',
  half_yearly: 'im Halbjahr',
  yearly: 'im Jahr',
} as const satisfies Record<CostInterval, string | null>

function period(cost: Cost, today: CalendarDay): string | null {
  if (cost.start_date > today) return `ab\u00a0${shortDay(cost.start_date, today)}`
  if (cost.end_date !== null) return `bis\u00a0${shortDay(cost.end_date, today)}`
  return null
}

export function costRowView(cost: Cost, today: CalendarDay) {
  const per = perInterval[cost.interval]
  return {
    monthly: monthlyShare(cost),
    rhythm: per === null ? null : { amount: cost.amount, per },
    period: period(cost, today),
  }
}

export const categoryLabels = {
  loan: 'Kredit',
  energy: 'Versorgung',
  insurance: 'Versicherung',
  taxes: 'Steuern',
  waste: 'Abfall',
  maintenance: 'Wartung',
  other: 'Sonstiges',
} as const satisfies Record<CostCategory, string>

export const categoryTones = {
  loan: 'berry',
  energy: 'honey',
  insurance: 'sky',
  taxes: 'brick',
  waste: 'linen',
  maintenance: 'sage',
  other: 'linen',
} as const satisfies Record<CostCategory, PaletteTone>
