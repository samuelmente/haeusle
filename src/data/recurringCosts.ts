import { useSuspenseQuery } from '@tanstack/react-query'
import { addCalendarMonths, toCalendarDay } from '@/lib/calendarDay'
import { renewedEnd } from '@/lib/costs/contract'
import type { CostValues } from '@/lib/costs/form'
import { endContract, takeBackAmount, termOf } from '@/lib/costs/newAmount'
import { binsQuery } from './bins'
import { collections } from './collections'
import { listWindow, useListedEntry } from './listWindow'
import { newRecordId } from './recordId'
import { recurringTasksQuery } from './recurringTasks'
import { saveChanges } from './saveChange'

export type RecurringCost = { id: string; replaces: string | null } & CostValues

// Same as the migration
export const recurringCostLimits = { title: 200, provider: 200, contract_number: 100 } as const

const costWindow = listWindow({
  collection: collections.recurring_costs,
  open: 'end_date = ""',
  done: 'end_date != ""',
  doneAt: 'end_date',
  recentSince: (today) => addCalendarMonths(today, -12),
  inProjects: false,
})

export const recurringCostsQuery = costWindow.query

export function useRecurringCost(id: string): RecurringCost | null | undefined {
  return useListedEntry(useSuspenseQuery(recurringCostsQuery).data, id, costWindow.olderQuery)
}

export function useRecurringCosts() {
  const { data: costs } = useSuspenseQuery(recurringCostsQuery)
  return { costs, loadOlder: costWindow.loadOlder }
}

export function useRecurringCostActions() {
  const { costs } = useRecurringCosts()
  const { data: bins } = useSuspenseQuery(binsQuery)
  const { data: tasks } = useSuspenseQuery(recurringTasksQuery)

  const addCost = (fields: CostValues) =>
    saveChanges([
      collections.recurring_costs.create({ id: newRecordId(), replaces: null, ...fields }),
    ])

  const updateCost = (id: string, fields: Partial<CostValues>) =>
    saveChanges([collections.recurring_costs.update(id, fields)])

  const linkedTo = (id: string) => ({
    bins: bins.filter((bin) => bin.recurring_cost === id),
    tasks: tasks.filter((task) => task.recurring_cost === id),
  })

  const linksTo = (id: string, recurring_cost: string | null) => {
    const linked = linkedTo(id)
    return [
      ...linked.bins.map((bin) => collections.bins.update(bin.id, { recurring_cost })),
      ...linked.tasks.map((task) =>
        collections.recurring_tasks.update(task.id, { recurring_cost }),
      ),
    ]
  }

  // Keeps the chain of new amounts whole when one leaves it or a new one joins
  const passOn = (id: string, replaces: string | null) =>
    costs
      .filter((cost) => cost.replaces === id)
      .map((cost) => collections.recurring_costs.update(cost.id, { replaces }))

  const goBackTo = (kept: RecurringCost, takenBack: readonly RecurringCost[]) =>
    saveChanges([
      collections.recurring_costs.update(kept.id, termOf(kept)),
      ...takenBack.flatMap(({ id }) => [
        ...linksTo(id, kept.id),
        ...passOn(id, kept.id),
        collections.recurring_costs.remove(id),
      ]),
    ])

  // PocketBase clears the relations on the server, the cached costs, bins and tasks would keep them
  const deleteCost = (cost: RecurringCost) => {
    const planned = cost.start_date > toCalendarDay(new Date())
    const before = planned ? takeBackAmount(costs, cost) : null
    if (before !== null) return goBackTo(before, [cost])
    saveChanges([
      ...linksTo(cost.id, costs.find((next) => next.replaces === cost.id)?.id ?? null),
      ...passOn(cost.id, cost.replaces),
      collections.recurring_costs.remove(cost.id),
    ])
  }

  // A new amount that starts later gets its links from jobs on its first day
  const changeAmount = (id: string, ended: CostValues, next: CostValues) => {
    const nextId = newRecordId()
    const starts = next.start_date <= toCalendarDay(new Date())
    saveChanges([
      collections.recurring_costs.update(id, ended),
      // The cost from the page still carries its own id
      collections.recurring_costs.create({ ...next, id: nextId, replaces: id }),
      ...passOn(id, nextId),
      ...(starts ? linksTo(id, nextId) : []),
    ])
  }

  const cancelContract = (cost: RecurringCost) => {
    const { ended, takenBack } = endContract(costs, cost)
    if (takenBack.length > 0) return goBackTo(ended, takenBack)
    saveChanges([collections.recurring_costs.update(cost.id, { end_date: ended.end_date })])
  }

  const renewContract = (cost: RecurringCost) =>
    saveChanges([collections.recurring_costs.update(cost.id, { contract_end: renewedEnd(cost) })])

  return {
    linkedTo,
    addCost,
    updateCost,
    deleteCost,
    changeAmount,
    cancelContract,
    renewContract,
  }
}
