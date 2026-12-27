import { differenceInCalendarDays, parseISO } from 'date-fns'
import {
  addCalendarDays,
  addCalendarMonths,
  longDay,
  shortDay,
  type CalendarDay,
} from '../calendarDay.ts'
import { byDay } from '../compare.ts'

export type NoticeUnit = 'days' | 'weeks' | 'months'

export type Contract = {
  end_date: CalendarDay | null
  contract_end: CalendarDay | null
  notice_period: number | null
  notice_unit: NoticeUnit | null
  renewal_months: number | null
}

export const CANCEL_SOON_DAYS = 30

const unitDays = { days: 1, weeks: 7 } as const

// Months count from the day after, so 30 Nov minus 3 months is 31 Aug and not 30 Aug
function shiftEndByMonths(end: CalendarDay, months: number): CalendarDay {
  const start = addCalendarDays(end, 1)
  const shifted = addCalendarMonths(start, months)
  // A missing day like 30 Feb leaves the last day of the shorter month as the end
  return shifted.slice(8) < start.slice(8) ? shifted : addCalendarDays(shifted, -1)
}

function noticeDayOf(end: CalendarDay, contract: Contract): CalendarDay {
  const { notice_period, notice_unit } = contract
  if (notice_period === null || notice_unit === null) return end
  if (notice_unit === 'months') return shiftEndByMonths(end, -notice_period)
  return addCalendarDays(end, -notice_period * unitDays[notice_unit])
}

export function renewedEnd(contract: Contract): CalendarDay | null {
  const { contract_end, renewal_months } = contract
  if (contract_end === null || renewal_months === null) return null
  return shiftEndByMonths(contract_end, renewal_months)
}

const endsBy = (end: CalendarDay | null, contractEnd: CalendarDay) =>
  end !== null && end <= contractEnd

function openContract<C extends Contract>(contract: C) {
  const { end_date, contract_end } = contract
  if (contract_end === null || endsBy(end_date, contract_end)) return null
  return { contract, end: contract_end, day: noticeDayOf(contract_end, contract) }
}

export function isSoonCancellable(contract: Contract, today: CalendarDay): boolean {
  const open = openContract(contract)
  if (open === null || open.day > addCalendarDays(today, CANCEL_SOON_DAYS)) return false
  return open.day >= today || contract.renewal_months === null
}

export function lapsedRenewal(contract: Contract, today: CalendarDay): CalendarDay | null {
  const open = openContract(contract)
  const { renewal_months } = contract
  if (open === null || renewal_months === null || open.day >= today) return null
  let end = shiftEndByMonths(open.end, renewal_months)
  while (noticeDayOf(end, contract) < today) end = shiftEndByMonths(end, renewal_months)
  return end
}

function openContracts<C extends Contract>(contracts: readonly C[]) {
  return contracts
    .flatMap((contract) => openContract(contract) ?? [])
    .toSorted((a, b) => byDay(a.day, b.day))
}

const isUpcoming = (
  { contract, day }: { contract: Contract; day: CalendarDay },
  today: CalendarDay,
) => contract.renewal_months !== null && day >= today

export function nextNotice<C extends Contract>(
  contracts: readonly C[],
  today: CalendarDay,
): { contract: C; day: CalendarDay } | null {
  const next = openContracts(contracts).find((open) => isUpcoming(open, today))
  return next === undefined ? null : { contract: next.contract, day: next.day }
}

export function contractLine(contract: Contract, today: CalendarDay) {
  const open = openContract(contract)
  if (open === null) return null
  return {
    text:
      contract.renewal_months === null
        ? `Laufzeit bis\u00a0${shortDay(open.end, today)}`
        : `kündigen bis\u00a0${shortDay(open.day, today)}`,
    soon: isSoonCancellable(contract, today),
  }
}

export function noticeReminder<C extends Contract & { title: string }>(
  contracts: readonly C[],
  today: CalendarDay,
) {
  const open = openContracts(contracts)
  const soon = open.find(({ contract }) => isSoonCancellable(contract, today))
  const next = soon ?? open.find((entry) => isUpcoming(entry, today))
  if (next === undefined) return null
  const { contract, end, day } = next
  return {
    text:
      contract.renewal_months === null
        ? `${contract.title} Laufzeit bis\u00a0${shortDay(end, today)}`
        : `${contract.title} kündbar bis\u00a0${shortDay(day, today)}`,
    soon: soon !== undefined,
  }
}

const daysLeft = (from: CalendarDay, to: CalendarDay) =>
  differenceInCalendarDays(parseISO(to), parseISO(from))

function until(label: string, day: CalendarDay, today: CalendarDay) {
  const days = daysLeft(today, day)
  if (days === 0) return `${label} heute, ${longDay(day)}`
  return `${label} ${longDay(day)}, noch ${days} ${days === 1 ? 'Tag' : 'Tage'}`
}

function soonText(contract: Contract, end: CalendarDay, day: CalendarDay, today: CalendarDay) {
  if (contract.renewal_months !== null) return until('Kündigen bis', day, today)
  if (end < today) return `Laufzeit vorbei seit ${longDay(end)}`
  return until('Laufzeit bis', end, today)
}

export function soonCancellable<C extends Contract>(
  contracts: readonly C[],
  today: CalendarDay,
): { contract: C; text: string }[] {
  return openContracts(contracts)
    .filter(({ contract }) => isSoonCancellable(contract, today))
    .map(({ contract, end, day }) => ({ contract, text: soonText(contract, end, day, today) }))
}
