import type { RecurringCostsResponse, TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { fromStoredDateOrNull, toCalendarDay, toStoredDate } from '../../src/lib/calendarDay.ts'
import { lapsedRenewal, type Contract } from '../../src/lib/costs/contract.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { numberOrNull, orNull } from '../../src/lib/recordFields.ts'
import { catchUp } from './catchUp.ts'

export type ContractRecord = Pick<
  RecurringCostsResponse,
  'id' | 'end_date' | 'contract_end' | 'notice_period' | 'notice_unit' | 'renewal_months'
>

export function contract(record: ContractRecord): Contract {
  return {
    end_date: fromStoredDateOrNull(record.end_date),
    contract_end: fromStoredDateOrNull(record.contract_end),
    notice_period: numberOrNull(record.notice_period),
    notice_unit: orNull(record.notice_unit),
    renewal_months: numberOrNull(record.renewal_months),
  }
}

function warn(error: unknown) {
  console.warn(`renewals: ${errorText(error)}`)
}

export async function renewAll(pb: TypedPocketBase) {
  const today = toCalendarDay(new Date())
  const records = await pb
    .collection('recurring_costs')
    .getFullList({ filter: 'contract_end != "" && renewal_months > 0' })
  for (const record of records) {
    const end = lapsedRenewal(contract(record), today)
    if (end === null) continue
    await pb
      .collection('recurring_costs')
      .update(record.id, { contract_end: toStoredDate(end) })
      .catch(warn)
  }
}

export async function watchRenewals(pb: TypedPocketBase) {
  await catchUp(pb, () => renewAll(pb), warn)
}
