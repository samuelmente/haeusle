import type { CalendarDay } from '@/lib/calendarDay'
import type { Cents } from '@/lib/money'
import { placeName } from '@/lib/rooms'
import { type DatedProject, projectPeriodShort } from './period'
import type { ProjectStatus } from './status'

export type ViewableProject<I> = DatedProject & {
  title: string
  icon: I
  room: string | null
  planned_cost: Cents | null
}

export type ProjectRowView<I> = {
  title: string
  icon: I
  status: ProjectStatus
  place: string
  period: string
  cost: Cents | null
}

export type ProjectRowContext = {
  rooms: readonly { id: string; name: string }[]
  today: CalendarDay
}

export function projectRowView<I>(
  project: ViewableProject<I>,
  { rooms, today }: ProjectRowContext,
): ProjectRowView<I> {
  return {
    title: project.title,
    icon: project.icon,
    status: project.status,
    place: placeName(rooms, project.room),
    period: projectPeriodShort(project, today),
    cost: project.planned_cost,
  }
}
