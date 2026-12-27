import type { CalendarDay } from '@/lib/calendarDay'

export type TaskTodo = {
  recurring_task: string | null
  due_date: CalendarDay | null
  completed_at: string | null
}

export function openTodo<D extends TaskTodo>(task: { id: string }, todos: readonly D[]): D | null {
  return todos.find((todo) => todo.recurring_task === task.id && todo.completed_at === null) ?? null
}
