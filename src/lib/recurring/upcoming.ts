import { addCalendarDays, type CalendarDay } from '@/lib/calendarDay'
import { byDay, nullsLast } from '@/lib/compare'
import { openTodo, type TaskTodo } from '@/lib/recurring/openTodo'
import { nextPlanDate, type ScheduledTask } from '@/lib/recurring/plan'

type UpcomingRow<T, D> = { task: T } & (
  | { todo: D; date: CalendarDay | null }
  | { todo: null; date: CalendarDay }
)

export function upcoming<T extends ScheduledTask & { id: string }, D extends TaskTodo>(
  tasks: readonly T[],
  todos: readonly D[],
  today: CalendarDay,
): UpcomingRow<T, D>[] {
  const last = addCalendarDays(today, 30)
  return tasks
    .flatMap((task): UpcomingRow<T, D>[] => {
      const todo = openTodo(task, todos)
      if (todo)
        return todo.due_date === null || todo.due_date <= last
          ? [{ task, todo, date: todo.due_date }]
          : []
      if (task.paused) return []
      const date = nextPlanDate(task, today)
      return date <= last ? [{ task, todo: null, date }] : []
    })
    .toSorted((a, b) => nullsLast(a.date, b.date, byDay))
}
