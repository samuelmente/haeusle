import type {
  BinsResponse,
  RecurringCostsResponse,
  RecurringTasksResponse,
  TypedPocketBase,
} from '../../src/data/pocketbase-types.ts'
import { fromStoredDate, toCalendarDay } from '../../src/lib/calendarDay.ts'
import { runningCost } from '../../src/lib/costs/replace.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { catchUp } from './catchUp.ts'

export type CostRecord = Pick<RecurringCostsResponse, 'id' | 'replaces' | 'start_date'>

export type LinkRecord = Pick<RecurringTasksResponse | BinsResponse, 'id' | 'recurring_cost'>

function warn(error: unknown) {
  console.warn(`new amounts: ${errorText(error)}`)
}

export async function moveAll(pb: TypedPocketBase) {
  const today = toCalendarDay(new Date())
  const records = await pb.collection('recurring_costs').getFullList({ filter: 'replaces != ""' })
  const costs = records.map((record) => ({
    id: record.id,
    replaces: record.replaces,
    start_date: fromStoredDate(record.start_date),
  }))
  for (const collection of ['recurring_tasks', 'bins'] as const) {
    const links = await pb.collection(collection).getFullList({ filter: 'recurring_cost != ""' })
    for (const link of links) {
      const running = runningCost(costs, link.recurring_cost, today)
      if (running === link.recurring_cost) continue
      await pb.collection(collection).update(link.id, { recurring_cost: running }).catch(warn)
    }
  }
}

export async function watchNewAmounts(pb: TypedPocketBase) {
  await catchUp(pb, () => moveAll(pb), warn)
}
