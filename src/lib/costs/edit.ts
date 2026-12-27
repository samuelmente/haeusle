import { euroInput } from '@/lib/money'
import type { NoticeUnit } from './contract'
import { readCostForm, type CostForm, type CostValues } from './form'

export type CostChange = {
  [Field in keyof CostForm]: { field: Field; value: CostForm[Field] }
}[keyof CostForm]

export function costForm(cost: CostValues, noticeUnit: NoticeUnit): CostForm {
  return {
    ...cost,
    amount: euroInput(cost.amount),
    provider: cost.provider ?? '',
    contract_number: cost.contract_number ?? '',
    notice_period: cost.notice_period?.toString() ?? '',
    notice_unit: cost.notice_unit ?? noticeUnit,
    renewal_months: cost.renewal_months?.toString() ?? '',
  }
}

export function applyCostChange(form: CostForm, change: CostChange): CostForm {
  const next = { ...form, [change.field]: change.value }
  if (next.interval !== 'monthly' && next.due_month === null && next.start_date !== null) {
    next.due_month = Number(next.start_date.slice(5, 7))
  }
  return next
}

export function costChange(
  cost: CostValues,
  change: CostChange,
  noticeUnit: NoticeUnit,
): { fields: Partial<CostValues> } | { wrong: keyof CostForm } {
  const read = readCostForm(applyCostChange(costForm(cost, noticeUnit), change))
  // The saved cost is valid, so whatever the check finds comes from the change
  if ('wrong' in read) return { wrong: change.field }
  const changed = Object.entries(read.values).filter(
    ([field, value]) => value !== cost[field as keyof CostValues],
  )
  return { fields: Object.fromEntries(changed) }
}
