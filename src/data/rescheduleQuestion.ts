import type { CalendarDay } from '@/lib/calendarDay'
import { rescheduleQuestion } from '@/lib/recurring/labels'
import { asksToReschedule } from '@/lib/recurring/reschedule'
import { useRecurringTasks } from './recurringTasks'
import { useModules } from './settings'
import type { Todo } from './todos'

export type RescheduleQuestion = {
  message: string
  detail: string
  onReschedule: () => void
}

export function useRescheduleQuestion(
  today: CalendarDay,
): (todo: Todo) => RescheduleQuestion | null {
  const { tasks, checkAndReschedule } = useRecurringTasks()
  // Recurring off, its todos are plain todos
  const recurringOn = useModules().isOn('recurring')

  return (todo) =>
    recurringOn && asksToReschedule(tasks, todo, today)
      ? {
          ...rescheduleQuestion(todo.title, todo.due_date, today),
          onReschedule: () => checkAndReschedule(todo.recurring_task, todo.id),
        }
      : null
}
