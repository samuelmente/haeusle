import { fromStoredDateOrNull, toStoredDate } from '@/lib/calendarDay'
import {
  centsOrNull,
  orEmpty,
  orNull,
  orZero,
  pointInTime,
  recordWriter,
  same,
} from '@/lib/recordFields'
import type { ProjectsCategoryOptions, ProjectsResponse, Update } from './pocketbase-types'
import type { Project } from './projects'

export function projectFromRecord(record: ProjectsResponse): Project {
  return {
    id: record.id,
    title: record.title,
    room: orNull(record.room),
    category: orNull(record.category),
    status: record.status,
    assignee: orNull(record.assignee),
    planned_start: fromStoredDateOrNull(record.planned_start),
    planned_end: fromStoredDateOrNull(record.planned_end),
    actual_start: fromStoredDateOrNull(record.actual_start),
    actual_end: fromStoredDateOrNull(record.actual_end),
    completed_at: pointInTime(record.completed_at),
    completed_by: orNull(record.completed_by),
    planned_cost: centsOrNull(record.planned_cost),
    priority: record.priority,
    notes: orNull(record.notes),
    icon: record.icon,
  }
}

export const projectToRecord = recordWriter<Partial<Omit<Project, 'id'>>, Update<'projects'>>({
  title: same,
  room: orEmpty,
  // '' clears a select, but the generated type does not allow it
  category: (category) => orEmpty(category) as ProjectsCategoryOptions,
  status: same,
  assignee: orEmpty,
  planned_start: toStoredDate,
  planned_end: toStoredDate,
  actual_start: toStoredDate,
  actual_end: toStoredDate,
  completed_at: orEmpty,
  completed_by: orEmpty,
  planned_cost: orZero,
  priority: same,
  notes: orEmpty,
  icon: same,
})
