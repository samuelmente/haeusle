import type { CalendarDay } from '@/lib/calendarDay'
import { roomName } from '@/lib/rooms'
import { todoClaim, type Claim, type ClaimableTodo } from './claim'
import { todoDueLabel, type DueLabel } from './dueLabel'
import type { TodoPriority } from './order'

export type ViewableTodo = ClaimableTodo & {
  title: string
  priority: TodoPriority
  noisy: boolean
  due_date: CalendarDay | null
  completed_at: string | null
  assignee: string | null
  room: string | null
  project: string | null
}

export type TodoRowView<P> = {
  title: string
  completed: boolean
  priority: TodoPriority
  noisy: boolean
  due: DueLabel | null
  place: string[]
  person: P | null
  claim: Claim<P> | null
}

export type TodoRowContext<P> = {
  me: string
  people: readonly P[]
  rooms: readonly { id: string; name: string }[]
  projects: readonly { id: string; title: string; room: string | null }[]
  today: CalendarDay
}

export function todoRowView<P extends { id: string }>(
  todo: ViewableTodo,
  { me, people, rooms, projects, today }: TodoRowContext<P>,
): TodoRowView<P> {
  return {
    title: todo.title,
    completed: todo.completed_at !== null,
    priority: todo.priority,
    noisy: todo.noisy,
    due: todoDueLabel(todo, today),
    place: todoPlace(todo, rooms, projects),
    person: people.find((person) => person.id === todo.assignee) ?? null,
    claim: todoClaim(todo, me, people, today),
  }
}

function todoPlace(
  todo: ViewableTodo,
  rooms: TodoRowContext<unknown>['rooms'],
  projects: TodoRowContext<unknown>['projects'],
): string[] {
  const room = roomName(rooms, todo.room)
  const project = projects.find(({ id }) => id === todo.project)
  if (project === undefined) return room === null ? [] : [room]
  return room === null || project.room !== null ? [project.title] : [room, project.title]
}
