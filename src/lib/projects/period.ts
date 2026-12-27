import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { shortDay, yearOf, type CalendarDay } from '@/lib/calendarDay'
import type { ProjectStatus } from './status'

export type DatedProject = {
  status: ProjectStatus
  planned_start: CalendarDay | null
  planned_end: CalendarDay | null
  actual_start: CalendarDay | null
  actual_end: CalendarDay | null
}

const day = (value: string, pattern: string) => format(parseISO(value), pattern, { locale: de })

const dayWithYear = (value: string) => day(value, 'd.\u00a0MMM\u00a0yyyy')

function periodEnds(project: DatedProject): { start: CalendarDay | null; end: CalendarDay | null } {
  if (project.status === 'done') return { start: project.actual_start, end: project.actual_end }
  if (project.status === 'active') return { start: project.actual_start, end: project.planned_end }
  return { start: project.planned_start, end: project.planned_end }
}

export function projectPeriod(project: DatedProject): string {
  const active = project.status === 'active'
  const { start, end } = periodEnds(project)
  if (start === null) return end === null ? 'Ohne Termin' : `Bis ${dayWithYear(end)}`
  if (end === null) return `${active ? 'Seit' : 'Ab'} ${dayWithYear(start)}`
  // The start names its year only when it differs from the end's
  return `${shortDay(start, end)} bis ${dayWithYear(end)}`
}

export function projectPeriodShort(project: DatedProject, today: CalendarDay): string {
  if (project.status === 'done') {
    const end = project.actual_end
    if (end === null) return 'Ohne Termin'
    return yearOf(end) < yearOf(today) ? String(yearOf(end)) : day(end, 'LLL yyyy')
  }
  if (project.status === 'active') {
    const start = project.actual_start
    return start === null ? 'Ohne Termin' : `seit ${day(start, 'LLL yyyy')}`
  }
  const start = project.planned_start
  if (start === null) return 'Ohne Termin'
  return yearOf(start) >= yearOf(today) + 2 ? String(yearOf(start)) : day(start, 'LLL yyyy')
}
