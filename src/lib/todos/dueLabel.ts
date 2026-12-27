import { differenceInCalendarDays, parseISO } from 'date-fns'
import { shortDay, toCalendarDay, type CalendarDay } from '@/lib/calendarDay'

export type DueLabel = {
  label: string
  urgent: boolean
}

export function dueLabel(dueDate: CalendarDay | null, today: CalendarDay): DueLabel | null {
  if (dueDate === null) return null

  const days = differenceInCalendarDays(parseISO(dueDate), parseISO(today))

  if (days < 0) {
    const overdue = -days
    return { label: `Seit ${overdue} ${overdue === 1 ? 'Tag' : 'Tagen'} fällig`, urgent: true }
  }
  if (days === 0) return { label: 'Heute', urgent: true }
  if (days === 1) return { label: 'Morgen', urgent: false }
  if (days < 14) return { label: `In ${days} Tagen`, urgent: false }
  return { label: shortDay(dueDate, today), urgent: false }
}

export function todoDueLabel(
  todo: { due_date: CalendarDay | null; completed_at: string | null },
  today: CalendarDay,
): DueLabel | null {
  if (todo.completed_at !== null) {
    const completed = toCalendarDay(parseISO(todo.completed_at))
    const label =
      completed === today ? 'Heute erledigt' : `Erledigt am ${shortDay(completed, today)}`
    return { label, urgent: false }
  }
  return dueLabel(todo.due_date, today)
}
