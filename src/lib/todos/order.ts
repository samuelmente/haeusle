import type { CalendarDay } from '@/lib/calendarDay'
import { differenceInCalendarDays, isBefore, parseISO, startOfDay } from 'date-fns'
import { byDay, nullsLast } from '@/lib/compare'

export type TodoPriority = 'high' | 'medium' | 'low'

export type OrderableTodo = {
  priority: TodoPriority
  due_date: CalendarDay | null
  completed_at: string | null
  claimed_on: CalendarDay | null
}

export type TodoGroups<T> = {
  now: T[]
  next: T[]
  later: T[]
  done: T[]
}

const priorityPoints = { high: 0, medium: 10, low: 25 } satisfies Record<TodoPriority, number>
export const priorityRank = { high: 0, medium: 1, low: 2 } satisfies Record<TodoPriority, number>
const maxDays = 60
const daysWithoutDate = { high: 7, medium: 30, low: 45 } satisfies Record<TodoPriority, number>
const nextLimit = 35

export function isClaimedToday(
  todo: Pick<OrderableTodo, 'claimed_on'>,
  today: CalendarDay,
): boolean {
  return todo.claimed_on === today
}

export function groupTodos<T extends OrderableTodo>(
  todos: readonly T[],
  today: CalendarDay,
): TodoGroups<T> {
  const day = parseISO(today)
  const daysUntilDue = (todo: T) =>
    todo.due_date === null ? null : differenceInCalendarDays(parseISO(todo.due_date), day)
  const score = (todo: T) => {
    const days = daysUntilDue(todo)
    return (
      priorityPoints[todo.priority] +
      (days === null ? daysWithoutDate[todo.priority] : Math.min(days, maxDays))
    )
  }
  const byDate = (a: T, b: T) => nullsLast(a.due_date, b.due_date, byDay)

  const claimedToday = (todo: T) => isClaimedToday(todo, today)
  const byPriority = (a: T, b: T) => priorityRank[a.priority] - priorityRank[b.priority]

  const groups: TodoGroups<T> = { now: [], next: [], later: [], done: [] }
  for (const todo of todos) {
    const completedBeforeToday =
      todo.completed_at !== null && isBefore(parseISO(todo.completed_at), startOfDay(day))
    const days = daysUntilDue(todo)
    if (completedBeforeToday) groups.done.push(todo)
    else if (claimedToday(todo) || (days !== null && days <= 0)) groups.now.push(todo)
    else if (score(todo) <= nextLimit) groups.next.push(todo)
    else groups.later.push(todo)
  }

  groups.now.sort(
    (a, b) => Number(claimedToday(b)) - Number(claimedToday(a)) || byPriority(a, b) || byDate(a, b),
  )
  groups.next.sort((a, b) => score(a) - score(b) || byDate(a, b))
  groups.later.sort((a, b) => score(a) - score(b) || byDate(a, b))
  groups.done.sort((a, b) => (b.completed_at ?? '').localeCompare(a.completed_at ?? ''))
  return groups
}

export function countOpen(todos: readonly { completed_at: string | null }[]): number {
  return todos.filter((todo) => todo.completed_at === null).length
}
