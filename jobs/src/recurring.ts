import type { RecurringTasksResponse, TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import {
  fromStoredDate,
  fromStoredDateOrNull,
  toCalendarDay,
  toStoredDate,
} from '../../src/lib/calendarDay.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { todoDue, type ScheduledTask } from '../../src/lib/recurring/plan.ts'
import { catchUp } from './catchUp.ts'
import { enabledIn, enabledNow } from './modules.ts'
import { ignoreNotFound } from './notFound.ts'

export type TaskRecord = Pick<
  RecurringTasksResponse,
  | 'id'
  | 'title'
  | 'priority'
  | 'assignee'
  | 'interval_months'
  | 'lead_days'
  | 'paused'
  | 'anchor_date'
  | 'planned_until'
>

function schedule(record: TaskRecord): ScheduledTask {
  return {
    anchor_date: fromStoredDate(record.anchor_date),
    interval_months: record.interval_months,
    planned_until: fromStoredDateOrNull(record.planned_until),
    lead_days: record.lead_days,
    paused: record.paused,
  }
}

function warn(error: unknown) {
  console.warn(`recurring: ${errorText(error)}`)
}

export async function check(pb: TypedPocketBase, id: string) {
  if (!(await enabledNow(pb)).includes('recurring')) return
  // Read again: the realtime record may be outdated or the task deleted
  const task = await pb.collection('recurring_tasks').getOne(id).catch(ignoreNotFound)
  if (task === null) return
  const date = todoDue(schedule(task), toCalendarDay(new Date()))
  if (date === null) return
  const open = await pb.collection('todos').getList(1, 1, {
    filter: pb.filter('recurring_task = {:task} && completed_at = ""', { task: id }),
    skipTotal: true,
  })
  if (open.items.length > 0) return
  const batch = pb.createBatch()
  batch.collection('todos').create({
    title: task.title,
    priority: task.priority,
    assignee: task.assignee,
    due_date: toStoredDate(date),
    recurring_task: id,
  })
  batch.collection('recurring_tasks').update(id, { planned_until: toStoredDate(date) })
  await batch.send()
}

export async function watchRecurring(pb: TypedPocketBase) {
  // One check per task at a time, or two quick events create two todos
  const running = new Map<string, Promise<void>>()
  const checkInTurn = (id: string) => {
    const next = (running.get(id) ?? Promise.resolve()).then(() => check(pb, id)).catch(warn)
    running.set(id, next)
    void next.then(() => {
      if (running.get(id) === next) running.delete(id)
    })
    return next
  }
  let on = false
  let changes = 0
  const checkAll = async () => {
    const seen = changes
    const enabled = (await enabledNow(pb)).includes('recurring')
    // A switch that arrived during the read is newer
    if (seen === changes) on = enabled
    if (!enabled) return
    const tasks = await pb.collection('recurring_tasks').getFullList({ filter: 'paused = false' })
    for (const task of tasks) await checkInTurn(task.id)
  }
  await pb.collection('recurring_tasks').subscribe('*', ({ action, record }) => {
    if (action !== 'delete') void checkInTurn(record.id)
  })
  await pb.collection('todos').subscribe('*', ({ record }) => {
    if (record.recurring_task !== '') void checkInTurn(record.recurring_task)
  })
  // Jobs writes its heartbeat to settings too, so only switching recurring on checks all tasks
  await pb.collection('settings').subscribe('*', ({ record }) => {
    changes += 1
    const was = on
    on = enabledIn(record).includes('recurring')
    if (on && !was) void checkAll().catch(warn)
  })
  await catchUp(pb, checkAll, warn)
}
