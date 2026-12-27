import type { CalendarDay } from '@/lib/calendarDay'
import { filterTodos } from './filter'
import { groupTodos, type OrderableTodo } from './order'

export type AssignableTodo = OrderableTodo & {
  assignee: string | null
}

const topCount = 5

export function topTodos<T extends AssignableTodo>(
  todos: readonly T[],
  me: string,
  today: CalendarDay,
): T[] {
  const groups = groupTodos(filterTodos(todos, 'mine', me), today)
  return [...groups.now, ...groups.next, ...groups.later].slice(0, topCount)
}
