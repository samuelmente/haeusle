import type { Cents } from '@/lib/money'
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import type { TodoPriority } from '@/lib/todos/order'
import type { PaletteTone } from '@/styles/tones'
import { useAuth } from './auth'
import { collections } from './collections'
import { RecurringTasksIconOptions } from './pocketbase-types'
import { newRecordId } from './recordId'
import { saveChanges } from './saveChange'
import { newTodo } from './todos'

export const recurringTaskIcons = Object.values(RecurringTasksIconOptions)

export type RecurringTask = {
  id: string
  title: string
  room: string | null
  priority: TodoPriority
  interval_months: number
  lead_days: number
  cost: Cents | null
  assignee: string | null
  paused: boolean
  anchor_date: CalendarDay
  planned_until: CalendarDay | null
  note: string | null
  icon: RecurringTasksIconOptions
  tone: PaletteTone
  recurring_cost: string | null
}

// Same as the migration
export const recurringTaskLimits = { title: 200, note: 2000 } as const

export type RecurringTaskFields = Omit<RecurringTask, 'id' | 'paused' | 'planned_until'>

export const recurringTasksQuery = queryOptions({
  queryKey: collections.recurring_tasks.queryKey,
  queryFn: collections.recurring_tasks.list,
})

export function useRecurringTasks() {
  const { data: tasks } = useSuspenseQuery(recurringTasksQuery)
  const { userId: me } = useAuth()

  const addTask = (fields: RecurringTaskFields) =>
    saveChanges([
      collections.recurring_tasks.create({
        id: newRecordId(),
        ...fields,
        paused: false,
        planned_until: null,
      }),
    ])

  const updateTask = (id: string, fields: Partial<RecurringTaskFields>) =>
    saveChanges([collections.recurring_tasks.update(id, fields)])

  const setPaused = (id: string, paused: boolean) =>
    saveChanges([collections.recurring_tasks.update(id, { paused })])

  // A plan date without a todo yet, so jobs will not create one for it afterwards
  const checkPlanDate = (task: RecurringTask, date: CalendarDay) => {
    const todo = newTodo({
      title: task.title,
      priority: task.priority,
      due_date: date,
      completed_at: new Date().toISOString(),
      completed_by: me,
      assignee: task.assignee,
      room: task.room,
      recurring_task: task.id,
    })
    saveChanges([
      collections.todos.create(todo),
      collections.recurring_tasks.update(task.id, { planned_until: date }),
    ])
  }

  const checkAndReschedule = (taskId: string, todoId: string) => {
    const today = toCalendarDay(new Date())
    saveChanges([
      collections.todos.update(todoId, {
        completed_at: new Date().toISOString(),
        completed_by: me,
      }),
      collections.recurring_tasks.update(taskId, { anchor_date: today, planned_until: today }),
    ])
  }

  // Done todos stay, PocketBase empties their relation
  const deleteTask = (id: string, openTodoId: string | null) =>
    saveChanges([
      ...(openTodoId === null ? [] : [collections.todos.remove(openTodoId)]),
      collections.recurring_tasks.remove(id),
    ])

  return { tasks, addTask, updateTask, setPaused, checkPlanDate, checkAndReschedule, deleteTask }
}
