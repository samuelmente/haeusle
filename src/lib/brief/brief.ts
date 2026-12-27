import { addDays, setHours, startOfDay } from 'date-fns'
import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import type { ShoppingStatus } from '@/lib/shopping/order'

type DoneEntry = {
  title: string
  completed_at: string | null
  completed_by: string | null
}

type BriefShoppingItem = {
  title: string
  status: ShoppingStatus
  ordered_at: CalendarDay | null
  ordered_by: string | null
  arrived_at: string | null
  arrived_by: string | null
}

type BriefPickup = {
  bin: string
  put_out_at: string | null
  put_out_by: string | null
  put_back_at: string | null
  put_back_by: string | null
}

type BriefThanks = {
  from: string
  to: string
  delivered_at: string | null
}

export type BriefEntries<Icon extends string = string> = {
  todos: readonly DoneEntry[]
  projects: readonly (DoneEntry & { icon: Icon })[]
  shopping: readonly BriefShoppingItem[]
  pickups: readonly BriefPickup[]
  thanks: readonly BriefThanks[]
}

export type Brief<Icon extends string = string> = {
  from: string
  thanked: boolean
  projects: { title: string; icon: Icon }[]
  todos: string[]
  shopping: { ordered: string[]; bought: string[] }
  bins: { bin: string; step: 'put_out' | 'put_back' }[]
}

export function dailyBrief<Icon extends string>(
  entries: BriefEntries<Icon>,
  person: string,
  lastBrief: Date | null,
  now: Date,
): Brief<Icon>[] {
  const start = briefStart(lastBrief, now)
  if (start === null) return []

  const since = lastBrief ?? start
  const byOther = (at: string | null, by: string | null): by is string =>
    at !== null && by !== null && by !== person && new Date(at) > since

  const briefs = new Map<string, Brief<Icon>>()
  const briefOf = (from: string): Brief<Icon> => {
    let brief = briefs.get(from)
    if (brief === undefined) {
      brief = {
        from,
        thanked: false,
        projects: [],
        todos: [],
        shopping: { ordered: [], bought: [] },
        bins: [],
      }
      briefs.set(from, brief)
    }
    return brief
  }

  for (const todo of entries.todos) {
    if (byOther(todo.completed_at, todo.completed_by)) {
      briefOf(todo.completed_by).todos.push(todo.title)
    }
  }
  for (const project of entries.projects) {
    if (byOther(project.completed_at, project.completed_by)) {
      briefOf(project.completed_by).projects.push({ title: project.title, icon: project.icon })
    }
  }

  // Orders carry only a day, so a brief shows the days from the last brief's day up to yesterday
  const firstDay = toCalendarDay(start)
  const todayDay = toCalendarDay(dayStart(now))
  for (const item of entries.shopping) {
    if (
      item.status === 'arrived' &&
      item.ordered_at === null &&
      byOther(item.arrived_at, item.arrived_by)
    ) {
      briefOf(item.arrived_by).shopping.bought.push(item.title)
    }
    if (
      (item.status === 'ordered' || item.status === 'arrived') &&
      item.ordered_at !== null &&
      item.ordered_by !== null &&
      item.ordered_by !== person &&
      item.ordered_at >= firstDay &&
      item.ordered_at < todayDay
    ) {
      briefOf(item.ordered_by).shopping.ordered.push(item.title)
    }
  }

  for (const pickup of entries.pickups) {
    if (byOther(pickup.put_out_at, pickup.put_out_by)) {
      briefOf(pickup.put_out_by).bins.push({ bin: pickup.bin, step: 'put_out' })
    }
    if (byOther(pickup.put_back_at, pickup.put_back_by)) {
      briefOf(pickup.put_back_by).bins.push({ bin: pickup.bin, step: 'put_back' })
    }
  }

  for (const thanks of entries.thanks) {
    if (thanks.to === person && thanks.delivered_at === null) briefOf(thanks.from).thanked = true
  }

  return [...briefs.values()]
}

export function briefStart(lastBrief: Date | null, now: Date): Date | null {
  if (lastBrief === null) return addDays(dayStart(now), -1)
  return lastBrief >= dayStart(now) ? null : dayStart(lastBrief)
}

// The day starts at 5:00 local time, so a brief seen at night still counts for the day before
export function dayStart(now: Date): Date {
  const start = setHours(startOfDay(now), 5)
  return now < start ? addDays(start, -1) : start
}
