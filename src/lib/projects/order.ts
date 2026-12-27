import type { CalendarDay } from '@/lib/calendarDay'
import { byDay, nullsLast } from '@/lib/compare'
import { priorityRank, type TodoPriority } from '@/lib/todos/order'
import type { ProjectStatus } from './status'

export type OrderableProject = {
  status: ProjectStatus
  priority: TodoPriority
  planned_start: CalendarDay | null
  actual_end: CalendarDay | null
}

export type ProjectGroups<T> = {
  active: T[]
  planned: T[]
  ideas: T[]
  done: T[]
}

const groupOf = {
  active: 'active',
  planned: 'planned',
  idea: 'ideas',
  done: 'done',
} as const satisfies Record<ProjectStatus, keyof ProjectGroups<unknown>>

export function groupProjects<T extends OrderableProject>(
  projects: readonly T[],
): ProjectGroups<T> {
  const groups: ProjectGroups<T> = { active: [], planned: [], ideas: [], done: [] }
  for (const project of projects) {
    groups[groupOf[project.status]].push(project)
  }

  const byStart = (a: T, b: T) =>
    nullsLast(a.planned_start, b.planned_start, byDay) ||
    priorityRank[a.priority] - priorityRank[b.priority]
  groups.active.sort(byStart)
  groups.planned.sort(byStart)
  groups.ideas.sort(byStart)
  groups.done.sort((a, b) => nullsLast(a.actual_end, b.actual_end, (x, y) => byDay(y, x)))
  return groups
}

const nextCount = 4

export function nextProjects<T extends OrderableProject>(projects: readonly T[]): T[] {
  const groups = groupProjects(projects)
  return [...groups.active, ...groups.planned].slice(0, nextCount)
}
