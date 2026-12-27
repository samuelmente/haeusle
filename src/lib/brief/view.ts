import { differenceInCalendarDays, format } from 'date-fns'
import { de } from 'date-fns/locale'
import { counted } from '@/lib/counted'
import { dayStart, type Brief } from '@/lib/brief/brief'

type LinesGroup = { kind: 'lines'; heading: string; lines: string[] }

type ProjectsGroup<Icon extends string> = {
  kind: 'projects'
  heading: string
  projects: { line: string; icon: Icon }[]
}

type ShoppingGroup = {
  kind: 'shopping'
  heading: string
  summary: string
  detail: string
  items: { title: string; step: string }[]
}

type BriefGroup<Icon extends string> = LinesGroup | ProjectsGroup<Icon> | ShoppingGroup

export type BriefView<Icon extends string = string> = {
  since: string
  title: string
  thanks: string | null
  onlyThanks: boolean
  waiting: string
  groups: BriefGroup<Icon>[]
}

const binSteps = { put_out: 'rausgestellt', put_back: 'zurückgestellt' } as const

export function briefView<Icon extends string>(
  brief: Brief<Icon>,
  name: string,
  lastBrief: Date | null,
  now: Date,
  place: { number: number; of: number },
): BriefView<Icon> {
  const groups: BriefGroup<Icon>[] = []
  const lines = (one: string, many: string, entries: string[]) => {
    if (entries.length > 0) {
      groups.push({ kind: 'lines', heading: entries.length === 1 ? one : many, lines: entries })
    }
  }

  if (brief.projects.length > 0) {
    groups.push({
      kind: 'projects',
      heading: brief.projects.length === 1 ? 'Projekt' : 'Projekte',
      projects: brief.projects.map(({ title, icon }) => ({ line: `${title} ist fertig`, icon })),
    })
  }
  lines('Todo', 'Todos', brief.todos)

  const { ordered, bought } = brief.shopping
  const summary = counted(ordered.length + bought.length, 'Einkauf', 'Einkäufe')
  if (summary !== null) {
    groups.push({
      kind: 'shopping',
      heading: 'Einkauf',
      summary,
      detail: [
        counted(ordered.length, 'bestellt', 'bestellt'),
        counted(bought.length, 'gekauft', 'gekauft'),
      ]
        .filter((part) => part !== null)
        .join(' · '),
      items: [
        ...ordered.map((title) => ({ title, step: 'bestellt' })),
        ...bought.map((title) => ({ title, step: 'gekauft' })),
      ],
    })
  }

  lines(
    'Tonne',
    'Tonnen',
    brief.bins.map(({ bin, step }) => `${bin} ${binSteps[step]}`),
  )

  const thanks = brief.thanked ? `${name} sagt danke` : null
  const onlyThanks = thanks !== null && groups.length === 0
  return {
    since:
      place.of > 1
        ? `${sinceText(lastBrief, now)} · Brief ${place.number} von ${place.of}`
        : sinceText(lastBrief, now),
    title: onlyThanks ? thanks : `${name} hat erledigt`,
    thanks: onlyThanks ? null : thanks,
    onlyThanks,
    waiting: `Brief von ${name}`,
    groups,
  }
}

function sinceText(lastBrief: Date | null, now: Date): string {
  if (lastBrief === null) return 'Seit gestern'
  const day = dayStart(lastBrief)
  const daysAgo = differenceInCalendarDays(dayStart(now), day)
  if (daysAgo === 1) return 'Seit gestern'
  if (daysAgo < 7) return `Seit ${format(day, 'EEEE', { locale: de })}`
  return `Seit ${format(day, 'd. MMMM', { locale: de })}`
}

export function backText(laterUntil: Date): string {
  return `Kommt ab ${format(laterUntil, 'H:mm')} wieder`
}
