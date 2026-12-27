import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import type { StatusTone } from '@/styles/tones'

export type ProjectStatus = 'idea' | 'planned' | 'active' | 'done'

export const statusLabels = {
  idea: 'Idee',
  planned: 'Geplant',
  active: 'Läuft',
  done: 'Erledigt',
} as const satisfies Record<ProjectStatus, string>

export function statusTone(status: ProjectStatus): StatusTone {
  return status === 'idea' ? 'idle' : status
}

type ActualDays = { actual_start: CalendarDay | null; actual_end: CalendarDay | null }
type Completion = { completed_at: string | null; completed_by: string | null }

export function statusChanges(
  project: { status: ProjectStatus } & ActualDays,
  next: ProjectStatus,
  now: Date,
  me: string | null,
): { status: ProjectStatus } & Partial<ActualDays & Completion> {
  if (next === project.status) return { status: next }
  const today = toCalendarDay(now)
  if (next === 'done') {
    return {
      status: next,
      ...(project.actual_end === null && { actual_end: today }),
      completed_at: now.toISOString(),
      completed_by: me,
    }
  }
  // Today as the start would come after an end added for an old project
  const starts = next === 'active' && project.actual_start === null && project.actual_end === null
  // Cleared from any status: the other person may have finished it without this device knowing
  return {
    status: next,
    ...(starts && { actual_start: today }),
    completed_at: null,
    completed_by: null,
  }
}
