import { fromStoredDate, fromStoredDateOrNull, toStoredDate } from '@/lib/calendarDay'
import { cents } from '@/lib/money'
import { numberOrNull, orEmpty, orNull, orZero, recordWriter, same } from '@/lib/recordFields'
import type {
  RecurringCostsNoticeUnitOptions,
  RecurringCostsResponse,
  Update,
} from './pocketbase-types'
import type { RecurringCost } from './recurringCosts'

export function recurringCostFromRecord(record: RecurringCostsResponse): RecurringCost {
  return {
    id: record.id,
    title: record.title,
    category: record.category,
    icon: record.icon,
    tone: record.tone,
    amount: cents(record.amount),
    interval: record.interval,
    due_month: numberOrNull(record.due_month),
    start_date: fromStoredDate(record.start_date),
    end_date: fromStoredDateOrNull(record.end_date),
    provider: orNull(record.provider),
    contract_number: orNull(record.contract_number),
    contract_end: fromStoredDateOrNull(record.contract_end),
    notice_period: numberOrNull(record.notice_period),
    notice_unit: orNull(record.notice_unit),
    renewal_months: numberOrNull(record.renewal_months),
    replaces: orNull(record.replaces),
  }
}

export const recurringCostToRecord = recordWriter<
  Partial<Omit<RecurringCost, 'id'>>,
  Update<'recurring_costs'>
>({
  title: same,
  category: same,
  icon: same,
  tone: same,
  amount: same,
  interval: same,
  due_month: orZero,
  start_date: toStoredDate,
  end_date: toStoredDate,
  provider: orEmpty,
  contract_number: orEmpty,
  contract_end: toStoredDate,
  notice_period: orZero,
  // '' clears a select, but the generated type does not allow it
  notice_unit: (unit) => orEmpty(unit) as RecurringCostsNoticeUnitOptions,
  renewal_months: orZero,
  replaces: orEmpty,
})
