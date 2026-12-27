import { fromStoredDateOrNull, toStoredDate } from '@/lib/calendarDay'
import { orEmpty, orNull, pointInTime, recordWriter, same } from '@/lib/recordFields'
import type { TodoCategoriesResponse, TodosResponse, Update } from './pocketbase-types'
import type { Category, Todo } from './todos'

export function todoFromRecord(record: TodosResponse): Todo {
  return {
    id: record.id,
    title: record.title,
    priority: record.priority,
    noisy: record.noisy,
    due_date: fromStoredDateOrNull(record.due_date),
    completed_at: pointInTime(record.completed_at),
    completed_by: orNull(record.completed_by),
    assignee: orNull(record.assignee),
    room: orNull(record.room),
    category: orNull(record.category),
    claimed_by: orNull(record.claimed_by),
    claimed_on: fromStoredDateOrNull(record.claimed_on),
    recurring_task: orNull(record.recurring_task),
    project: orNull(record.project),
  }
}

export function categoryFromRecord(record: TodoCategoriesResponse): Category {
  return { id: record.id, name: record.name, merged_into: orNull(record.merged_into) }
}

export const categoryToRecord = recordWriter<
  Partial<Omit<Category, 'id'>>,
  Update<'todo_categories'>
>({ name: same, merged_into: orEmpty })

export const todoToRecord = recordWriter<Partial<Omit<Todo, 'id'>>, Update<'todos'>>({
  title: same,
  priority: same,
  noisy: same,
  due_date: toStoredDate,
  completed_at: orEmpty,
  completed_by: orEmpty,
  assignee: orEmpty,
  room: orEmpty,
  category: orEmpty,
  claimed_by: orEmpty,
  claimed_on: toStoredDate,
  recurring_task: orEmpty,
  project: orEmpty,
})
