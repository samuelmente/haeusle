import type { CalendarDay } from '@/lib/calendarDay'
import type { TaskTodo } from '@/lib/recurring/openTodo'
import { isLate } from '@/lib/recurring/plan'

export function asksToReschedule<D extends Pick<TaskTodo, 'recurring_task' | 'due_date'>>(
  tasks: readonly { id: string; interval_months: number }[],
  todo: D,
  today: CalendarDay,
): todo is D & { recurring_task: string; due_date: CalendarDay } {
  const task = tasks.find((task) => task.id === todo.recurring_task)
  if (!task || todo.due_date === null) return false
  return isLate(todo.due_date, today, task.interval_months)
}
