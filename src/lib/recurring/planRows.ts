import type { CalendarDay } from '@/lib/calendarDay'
import { byDay, nullsLast } from '@/lib/compare'
import { compareNames } from '@/lib/names'
import { openTodo, type TaskTodo } from '@/lib/recurring/openTodo'
import { nextPlanDate, type ScheduledTask } from '@/lib/recurring/plan'
import { roomName } from '@/lib/rooms'

type PlanTask = ScheduledTask & {
  id: string
  room: string | null
}

type PlanRow<T, D> = {
  task: T
  todo: D | null
  date: CalendarDay | null
}

export function planRows<T extends PlanTask, D extends TaskTodo>(
  tasks: readonly T[],
  todos: readonly D[],
  today: CalendarDay,
  sortBy: 'date' | 'room',
  rooms: readonly { id: string; name: string }[],
): PlanRow<T, D>[] {
  const roomOf = (row: PlanRow<T, D>) => roomName(rooms, row.task.room)
  return tasks
    .map((task) => {
      const todo = openTodo(task, todos)
      if (task.paused) return { task, todo, date: null }
      return { task, todo, date: todo ? todo.due_date : nextPlanDate(task, today) }
    })
    .toSorted(
      (a, b) =>
        Number(a.task.paused) - Number(b.task.paused) ||
        (sortBy === 'room' ? nullsLast(roomOf(a), roomOf(b), compareNames) : 0) ||
        nullsLast(a.date, b.date, byDay),
    )
}
