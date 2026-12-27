import type { CalendarDay } from '@/lib/calendarDay'
import type { Cents } from '@/lib/money'
import { queryOptions, useQueries, useSuspenseQuery } from '@tanstack/react-query'
import { suggestedIcon, type ProjectCategory } from '@/lib/projects/icon'
import type { ProjectStatus } from '@/lib/projects/status'
import type { TodoPriority } from '@/lib/todos/order'
import { collections } from './collections'
import { queryClient } from './queryClient'
import { newRecordId } from './recordId'
import { saveChanges } from './saveChange'
import { projectShoppingQuery } from './shopping'
import { projectTodosQuery } from './todos'
import { ProjectsIconOptions } from './pocketbase-types'

export type Project = {
  id: string
  title: string
  room: string | null
  category: ProjectCategory | null
  status: ProjectStatus
  assignee: string | null
  planned_start: CalendarDay | null
  planned_end: CalendarDay | null
  actual_start: CalendarDay | null
  actual_end: CalendarDay | null
  completed_at: string | null
  completed_by: string | null
  planned_cost: Cents | null
  priority: TodoPriority
  notes: string | null
  icon: ProjectsIconOptions
}

// Same as the migration
export const projectLimits = { title: 200, notes: 2000 } as const

export const projectIcons = Object.values(ProjectsIconOptions)

export type ProjectChanges = Partial<Omit<Project, 'id'>>

type LinkedEntries = { todos: readonly string[]; items: readonly string[] }

export const projectsQuery = queryOptions({
  queryKey: collections.projects.queryKey,
  queryFn: collections.projects.list,
})

export function useProjects() {
  const { data: projects } = useSuspenseQuery(projectsQuery)

  const updateProject = (id: string, changes: ProjectChanges) =>
    saveChanges([collections.projects.update(id, changes)])

  const addProject = (title: string) => {
    const project: Project = {
      id: newRecordId(),
      title,
      room: null,
      category: null,
      status: 'idea',
      assignee: null,
      planned_start: null,
      planned_end: null,
      actual_start: null,
      actual_end: null,
      completed_at: null,
      completed_by: null,
      planned_cost: null,
      priority: 'medium',
      notes: null,
      icon: suggestedIcon(title, null),
    }
    saveChanges([collections.projects.create(project)])
    return project.id
  }

  // PocketBase empties the relation only on the server, the loaded entries follow here
  const deleteProject = (id: string) => {
    saveChanges([collections.projects.remove(id)])
    for (const { queryKey } of [collections.todos, collections.shopping_items]) {
      queryClient.setQueryData<{ project: string | null }[]>(queryKey, (list) =>
        list?.map((entry) => (entry.project === id ? { ...entry, project: null } : entry)),
      )
    }
  }

  const deleteProjectWithEntries = (id: string, linked: LinkedEntries) =>
    saveChanges([
      ...linked.todos.map((todo) => collections.todos.remove(todo)),
      ...linked.items.map((item) => collections.shopping_items.remove(item)),
      collections.projects.remove(id),
    ])

  const assignTodos = (project: Pick<Project, 'id' | 'room'>, todoIds: readonly string[]) =>
    saveChanges(todoIds.map((todo) => collections.todos.update(todo, relationChanges(project))))

  const assignItems = (project: Pick<Project, 'id' | 'room'>, itemIds: readonly string[]) =>
    saveChanges(
      itemIds.map((item) => collections.shopping_items.update(item, relationChanges(project))),
    )

  return {
    projects,
    addProject,
    updateProject,
    deleteProject,
    deleteProjectWithEntries,
    assignTodos,
    assignItems,
  }
}

// The room too: the hook copies it only on the server. A project for the whole house leaves it as is
export function relationChanges(project: Pick<Project, 'id' | 'room'> | null) {
  if (project === null) return { project: null }
  return project.room === null
    ? { project: project.id }
    : { project: project.id, room: project.room }
}

// The lists leave out entries of done projects
export function useDoneProjectEntries(project: Pick<Project, 'id' | 'status'>) {
  const enabled = project.status === 'done'
  const results = useQueries({
    queries: [
      { ...projectTodosQuery(project.id), enabled },
      { ...projectShoppingQuery(project.id), enabled },
    ],
  })
  return !enabled || results.every((result) => result.isSuccess)
}
