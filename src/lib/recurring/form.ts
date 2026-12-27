import type { CalendarDay } from '@/lib/calendarDay'
import { parseEuro, type Cents } from '@/lib/money'
import { wholeNumber } from '@/lib/wholeNumber'

export type TaskForm = {
  title: string
  interval: string
  lead: string
  cost: string
  note: string
  anchor_date: CalendarDay | null
}

export type TaskFormField = 'title' | 'interval' | 'lead' | 'cost' | 'anchor_date'

export type TaskFormValues = {
  title: string
  interval_months: number
  lead_days: number
  cost: Cents | null
  note: string | null
  anchor_date: CalendarDay
}

export function readTaskForm(
  form: TaskForm,
): { values: TaskFormValues } | { wrong: TaskFormField[] } {
  const title = form.title.trim()
  const interval = wholeNumber(form.interval.trim(), 1, 120)
  const lead = wholeNumber(form.lead.trim(), 0, 90)
  const costText = form.cost.trim()
  const cost = costText === '' ? null : parseEuro(costText)
  const note = form.note.trim()

  const wrong = (
    [
      ['title', title === ''],
      ['interval', interval === null],
      ['lead', lead === null],
      ['cost', costText !== '' && cost === null],
      ['anchor_date', form.anchor_date === null],
    ] as const
  ).flatMap(([field, isWrong]) => (isWrong ? [field] : []))
  // The checks above already cover the nulls, TypeScript only needs them named again
  if (wrong.length > 0 || interval === null || lead === null || form.anchor_date === null) {
    return { wrong }
  }

  return {
    values: {
      title,
      interval_months: interval,
      lead_days: lead,
      cost,
      note: note === '' ? null : note,
      anchor_date: form.anchor_date,
    },
  }
}
