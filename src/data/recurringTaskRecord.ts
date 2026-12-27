import { fromStoredDate, fromStoredDateOrNull, toStoredDate } from '@/lib/calendarDay'
import { centsOrNull, orEmpty, orNull, orZero, recordWriter, same } from '@/lib/recordFields'
import type { RecurringTasksResponse, Update } from './pocketbase-types'
import type { RecurringTask } from './recurringTasks'

export function recurringTaskFromRecord(record: RecurringTasksResponse): RecurringTask {
  return {
    id: record.id,
    title: record.title,
    room: orNull(record.room),
    priority: record.priority,
    interval_months: record.interval_months,
    lead_days: record.lead_days,
    cost: centsOrNull(record.cost),
    assignee: orNull(record.assignee),
    paused: record.paused,
    anchor_date: fromStoredDate(record.anchor_date),
    planned_until: fromStoredDateOrNull(record.planned_until),
    note: orNull(record.note),
    icon: record.icon,
    tone: record.tone,
    recurring_cost: orNull(record.recurring_cost),
  }
}

export const recurringTaskToRecord = recordWriter<
  Partial<Omit<RecurringTask, 'id'>>,
  Update<'recurring_tasks'>
>({
  title: same,
  room: orEmpty,
  priority: same,
  interval_months: same,
  lead_days: same,
  cost: orZero,
  assignee: orEmpty,
  paused: same,
  anchor_date: toStoredDate,
  planned_until: toStoredDate,
  note: orEmpty,
  icon: same,
  tone: same,
  recurring_cost: orEmpty,
})
