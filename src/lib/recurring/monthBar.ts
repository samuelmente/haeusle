import { calendarDay, monthOf, shiftMonth, type CalendarDay, type Month } from '@/lib/calendarDay'
import { nextPlanDate, planDates, type ScheduledTask } from '@/lib/recurring/plan'

export type BarMonth = {
  month: Month
  planned: boolean
}

export function monthBar(
  task: ScheduledTask,
  openTodo: { due_date: CalendarDay | null } | null,
  today: CalendarDay,
): BarMonth[] {
  const first = monthOf(today)
  const dates = planDates(
    task,
    nextPlanDate(task, today),
    calendarDay(`${shiftMonth(first, 12)}-01`),
  )
  if (openTodo?.due_date) dates.push(openTodo.due_date)
  const planned = new Set(dates.map(monthOf))
  return Array.from({ length: 12 }, (_, index) => {
    const month = shiftMonth(first, index)
    return { month, planned: planned.has(month) }
  })
}
