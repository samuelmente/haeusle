import type { CalendarDay } from '@/lib/calendarDay'
import { parseEuro, type Cents } from '@/lib/money'
import { wholeNumber } from '@/lib/wholeNumber'
import type { PaletteTone } from '@/styles/tones'
import type { NoticeUnit } from './contract'
import { costIcon, type CostIconName } from './icon'
import type { CostCategory, CostInterval } from './month'
import { categoryTones } from './overview'

export type CostForm = {
  title: string
  category: CostCategory | null
  icon: CostIconName | null
  tone: PaletteTone | null
  amount: string
  interval: CostInterval
  due_month: number | null
  start_date: CalendarDay | null
  end_date: CalendarDay | null
  provider: string
  contract_number: string
  contract_end: CalendarDay | null
  notice_period: string
  notice_unit: NoticeUnit
  renewal_months: string
}

export type CostFormField =
  | 'title'
  | 'category'
  | 'amount'
  | 'due_month'
  | 'start_date'
  | 'end_date'
  | 'notice_period'
  | 'renewal_months'

export type CostValues = {
  title: string
  category: CostCategory
  icon: CostIconName
  tone: PaletteTone
  amount: Cents
  interval: CostInterval
  due_month: number | null
  start_date: CalendarDay
  end_date: CalendarDay | null
  provider: string | null
  contract_number: string | null
  contract_end: CalendarDay | null
  notice_period: number | null
  notice_unit: NoticeUnit | null
  renewal_months: number | null
}

// A new cost follows the tone of its category until one is chosen
export function costTone(category: CostCategory, tone: PaletteTone | null): PaletteTone {
  return tone ?? categoryTones[category]
}

function textOrNull(text: string): string | null {
  const trimmed = text.trim()
  return trimmed === '' ? null : trimmed
}

export function readCostForm(form: CostForm): { values: CostValues } | { wrong: CostFormField[] } {
  const amount = parseEuro(form.amount)
  const noticeText = form.notice_period.trim()
  const noticePeriod = wholeNumber(noticeText, 1, 365)
  const renewalText = form.renewal_months.trim()
  const renewalMonths = wholeNumber(renewalText, 1, 120)
  const title = form.title.trim()
  const monthly = form.interval === 'monthly'

  const wrong = (
    [
      ['title', title === ''],
      ['category', form.category === null],
      ['amount', amount === null || amount === 0],
      ['due_month', !monthly && form.due_month === null],
      ['start_date', form.start_date === null],
      [
        'end_date',
        form.start_date !== null && form.end_date !== null && form.end_date < form.start_date,
      ],
      ['notice_period', noticeText !== '' && noticePeriod === null],
      ['renewal_months', renewalText !== '' && renewalMonths === null],
    ] as const
  ).flatMap(([field, isWrong]) => (isWrong ? [field] : []))
  // The checks above already cover the nulls, TypeScript only needs them named again
  if (wrong.length > 0 || form.category === null || amount === null || form.start_date === null) {
    return { wrong }
  }

  return {
    values: {
      title,
      category: form.category,
      icon: costIcon(form.category, form.icon),
      tone: costTone(form.category, form.tone),
      amount,
      interval: form.interval,
      due_month: monthly ? null : form.due_month,
      start_date: form.start_date,
      end_date: form.end_date,
      provider: textOrNull(form.provider),
      contract_number: textOrNull(form.contract_number),
      contract_end: form.contract_end,
      notice_period: noticePeriod,
      notice_unit: noticePeriod === null ? null : form.notice_unit,
      renewal_months: renewalMonths,
    },
  }
}
