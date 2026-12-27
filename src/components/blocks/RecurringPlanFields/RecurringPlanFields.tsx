import { DateChoice } from '@/components/ui/DateChoice/DateChoice'
import { TextField } from '@/components/ui/TextField/TextField'
import { calendarDayOrNull, type CalendarDay } from '@/lib/calendarDay'
import type { TaskForm, TaskFormField } from '@/lib/recurring/form'

export type RecurringPlan = Pick<TaskForm, 'interval' | 'lead' | 'anchor_date'>

type RecurringPlanFieldsProps = {
  plan: RecurringPlan
  today: CalendarDay
  wrong: readonly TaskFormField[]
  onChange: (changes: Partial<RecurringPlan>) => void
}

const problems = {
  interval: 'Eine ganze Zahl von 1 bis 120 eintragen.',
  lead: 'Eine ganze Zahl von 0 bis 90 eintragen.',
  anchor_date: 'Ein Datum wählen.',
} satisfies Record<keyof RecurringPlan, string>

export function RecurringPlanFields({ plan, today, wrong, onChange }: RecurringPlanFieldsProps) {
  const errorOf = (field: keyof RecurringPlan) =>
    wrong.includes(field) ? problems[field] : undefined

  return (
    <>
      <TextField
        label="Alle wie viele Monate?"
        type="integer"
        width="short"
        autoComplete="off"
        maxLength={3}
        value={plan.interval}
        onCommit={(interval) => onChange({ interval })}
        error={errorOf('interval')}
      />
      <TextField
        label="Wie viele Tage vorher als Todo?"
        type="integer"
        width="short"
        autoComplete="off"
        maxLength={2}
        value={plan.lead}
        onCommit={(lead) => onChange({ lead })}
        error={errorOf('lead')}
      />
      <DateChoice
        label="Plan zählt ab"
        options={[{ label: 'Heute', date: today }]}
        date={plan.anchor_date}
        suggestion={today}
        fieldLabel="Datum"
        error={errorOf('anchor_date')}
        onChange={(date) => onChange({ anchor_date: calendarDayOrNull(date) })}
      />
    </>
  )
}
