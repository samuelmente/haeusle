import {
  addCalendarDays,
  calendarDay,
  monthOf,
  shiftMonth,
  type CalendarDay,
} from '@/lib/calendarDay'
import { parseEuro } from '@/lib/money'
import type { CostValues } from './form'

export type NewAmountForm = { amount: string; from: CalendarDay | null }

export type NewAmount = { ended: CostValues; next: CostValues }

export function canChangeAmount(cost: CostValues, today: CalendarDay): boolean {
  return (
    cost.start_date <= today &&
    (cost.end_date === null || (cost.end_date >= today && cost.end_date > cost.start_date))
  )
}

export function newAmountStart(cost: CostValues, today: CalendarDay): CalendarDay | null {
  const start = calendarDay(`${shiftMonth(monthOf(today), 1)}-01`)
  return cost.end_date !== null && start > cost.end_date ? null : start
}

export type NewAmountField = 'amount' | 'from'

export function readNewAmount(
  cost: CostValues,
  form: NewAmountForm,
): NewAmount | { wrong: NewAmountField[] } {
  const amount = parseEuro(form.amount)
  const { from } = form
  const wrong = (
    [
      ['amount', amount === null || amount === 0],
      [
        'from',
        from === null ||
          from <= cost.start_date ||
          (cost.end_date !== null && from > cost.end_date),
      ],
    ] as const
  ).flatMap(([field, isWrong]) => (isWrong ? [field] : []))
  // The checks above already cover the nulls, TypeScript only needs them named again
  if (wrong.length > 0 || amount === null || from === null) return { wrong }

  return {
    ended: {
      ...cost,
      end_date: addCalendarDays(from, -1),
      provider: null,
      contract_number: null,
      contract_end: null,
      notice_period: null,
      notice_unit: null,
      renewal_months: null,
    },
    next: { ...cost, amount, start_date: from },
  }
}

type LinkedCost = CostValues & { id: string; replaces: string | null }

// What a new amount takes over from the cost before and gives back
export function termOf(cost: CostValues) {
  const { end_date, provider, contract_number } = cost
  const { contract_end, notice_period, notice_unit, renewal_months } = cost
  return {
    end_date,
    provider,
    contract_number,
    contract_end,
    notice_period,
    notice_unit,
    renewal_months,
  }
}

export function takeBackAmount<C extends LinkedCost>(costs: readonly C[], cost: C): C | null {
  const before = costs.find(({ id }) => id === cost.replaces)
  if (before === undefined) return null
  return {
    ...before,
    end_date: cost.end_date,
    // Empty on the new amount when the contract was entered on the cost before after planning
    provider: cost.provider ?? before.provider,
    contract_number: cost.contract_number ?? before.contract_number,
    contract_end: cost.contract_end ?? before.contract_end,
    notice_period: cost.notice_period ?? before.notice_period,
    notice_unit: cost.notice_unit ?? before.notice_unit,
    renewal_months: cost.renewal_months ?? before.renewal_months,
  }
}

// takenBack is in the order of the chain, so each one passes on its next before it goes
export function endContract<C extends LinkedCost>(
  costs: readonly C[],
  cost: C,
): { ended: C; takenBack: C[] } {
  const { contract_end } = cost
  const before =
    contract_end !== null && cost.start_date > contract_end ? takeBackAmount(costs, cost) : null
  if (before === null) return { ended: { ...cost, end_date: contract_end }, takenBack: [] }
  const { ended, takenBack } = endContract(costs, before)
  return { ended, takenBack: [...takenBack, cost] }
}
