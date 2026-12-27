import { differenceInCalendarDays, differenceInCalendarMonths, parseISO } from 'date-fns'
import { addCalendarDays, addCalendarMonths, type CalendarDay } from '../calendarDay.ts'

export type PlannedTask = {
  anchor_date: CalendarDay
  interval_months: number
}

export type ScheduledTask = PlannedTask & {
  planned_until: CalendarDay | null
  lead_days: number
  paused: boolean
}

export function planDates(task: PlannedTask, from: CalendarDay, to: CalendarDay): CalendarDay[] {
  const dates = []
  for (let index = firstIndexFrom(task, from); ; index++) {
    const date = planDate(task, index)
    if (date > to) return dates
    dates.push(date)
  }
}

export function nextPlanDate(task: ScheduledTask, today: CalendarDay): CalendarDay {
  const afterPlanned = task.planned_until === null ? today : addCalendarDays(task.planned_until, 1)
  const from = afterPlanned > today ? afterPlanned : today
  return planDate(task, firstIndexFrom(task, from))
}

export function todoDue(task: ScheduledTask, today: CalendarDay): CalendarDay | null {
  if (task.paused) return null
  const date = nextPlanDate(task, today)
  return addCalendarDays(date, -task.lead_days) <= today ? date : null
}

export function isLate(dueDate: CalendarDay, doneOn: CalendarDay, intervalMonths: number): boolean {
  return differenceInCalendarDays(parseISO(doneOn), parseISO(dueDate)) > intervalMonths * 5
}

function planDate(task: PlannedTask, index: number): CalendarDay {
  // Counted from the anchor, so 31 January monthly gives 28 February and then 31 March again
  return addCalendarMonths(task.anchor_date, index * task.interval_months)
}

function firstIndexFrom(task: PlannedTask, day: CalendarDay): number {
  if (day <= task.anchor_date) return 0
  const months = differenceInCalendarMonths(parseISO(day), parseISO(task.anchor_date))
  let index = Math.floor(months / task.interval_months)
  while (planDate(task, index) < day) index++
  return index
}
