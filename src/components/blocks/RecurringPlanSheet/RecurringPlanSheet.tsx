import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import {
  RecurringPlanFields,
  type RecurringPlan,
} from '@/components/blocks/RecurringPlanFields/RecurringPlanFields'
import { showWrong } from '@/components/shared/showWrong'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { Sheet, type SheetHandle, type SheetOpenHandle } from '@/components/ui/Sheet/Sheet'
import { SheetActions } from '@/components/ui/SheetActions/SheetActions'
import type { CalendarDay } from '@/lib/calendarDay'
import { taskChange, taskForm } from '@/lib/recurring/edit'
import type { TaskFormField, TaskFormValues } from '@/lib/recurring/form'
import styles from '@/styles/dialogs.module.css'

type RecurringPlanSheetProps = {
  ref: Ref<SheetOpenHandle>
  task: TaskFormValues
  today: CalendarDay
  onSave: (fields: Partial<TaskFormValues>) => void
}

function planOf(task: TaskFormValues): RecurringPlan {
  const { interval, lead, anchor_date } = taskForm(task)
  return { interval, lead, anchor_date }
}

// The plan changes as a whole, or jobs would create a todo from a half-changed one
export function RecurringPlanSheet({ ref, task, today, onSave }: RecurringPlanSheetProps) {
  const sheet = useRef<SheetHandle>(null)
  const [plan, setPlan] = useState(() => planOf(task))
  // RecurringPlanFields holds the messages
  const { rejected, settle, replace } = useRejectedFields<TaskFormField, never>({})

  useImperativeHandle(ref, () => ({ open: () => sheet.current?.open() }))

  return (
    <Sheet
      ref={sheet}
      title="Plan ändern"
      onOpen={() => {
        setPlan(planOf(task))
        replace([])
      }}
    >
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          const change = taskChange(task, plan)
          if ('wrong' in change) {
            showWrong(event.currentTarget, () => replace(change.wrong))
            return
          }
          sheet.current?.close()
          if (Object.keys(change.fields).length > 0) onSave(change.fields)
        }}
      >
        <RecurringPlanFields
          plan={plan}
          today={today}
          wrong={rejected}
          onChange={(changes) => {
            setPlan((current) => ({ ...current, ...changes }))
            settle(Object.keys(changes), [])
          }}
        />
        <SheetActions submitLabel="Übernehmen" onCancel={() => sheet.current?.close()} />
      </form>
    </Sheet>
  )
}
