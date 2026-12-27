import { isMatch } from 'date-fns'
import { calendarDay, localNoon, type CalendarDay } from '@/lib/calendarDay'
import type { NamedPickup } from './pickup'

export type IcsEvent = {
  uid: string
  date: CalendarDay
  title: string
}

// Covers only what the city calendar uses: all-day events, no recurrence, no time zones
export function parseIcs(text: string): IcsEvent[] {
  // A line break followed by a space or tab continues the previous line
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)
  const events: IcsEvent[] = []
  let fields: Map<string, string> | null = null
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      fields = new Map()
    } else if (line === 'END:VEVENT') {
      const uid = fields?.get('UID')
      const date = toDay(fields?.get('DTSTART'))
      if (uid && date) events.push({ uid, date, title: unescapeText(fields?.get('SUMMARY') ?? '') })
      fields = null
    } else if (fields) {
      const colon = line.indexOf(':')
      if (colon === -1) continue
      // Parameters like ;VALUE=DATE sit between the name and the colon
      const name = line.slice(0, colon).split(';', 1)[0]?.toUpperCase() ?? ''
      fields.set(name, line.slice(colon + 1))
    }
  }
  return events
}

function toDay(start: string | undefined): CalendarDay | null {
  const match = start?.match(/^(\d{4})(\d{2})(\d{2})/)
  if (!match || !isMatch(match[0], 'yyyyMMdd')) return null
  return calendarDay(`${match[1]}-${match[2]}-${match[3]}`)
}

function unescapeText(value: string): string {
  return value.replace(/\\([\\;,nN])/g, (_, char: string) =>
    char === 'n' || char === 'N' ? '\n' : char,
  )
}

export type ImportBin = {
  id: string
  match_text: string
  interval_days: number | null
}

export type NewPickup = NamedPickup & { ics_uid: string }

export type ImportPlan = {
  pickups: NewPickup[]
  known: number
  unmatched: UnmatchedTitle[]
}

type UnmatchedTitle = {
  title: string
  dates: CalendarDay[]
}

export function planImport(
  events: readonly IcsEvent[],
  bins: readonly ImportBin[],
  knownUids: ReadonlySet<string>,
  today: CalendarDay,
  assigned: ReadonlyMap<string, string> = new Map(),
): ImportPlan {
  // An empty match_text would match every title
  const matchers = bins
    .filter((bin) => bin.match_text !== '' && bin.interval_days === null)
    .map((bin) => ({ id: bin.id, text: bin.match_text.toLowerCase() }))
  const seen = new Set(knownUids)
  const prefix = sharedStart([...new Set(events.map((event) => event.title))])
  const unmatched = new Map<string, CalendarDay[]>()
  const pickups: NewPickup[] = []
  let known = 0
  for (const event of events) {
    const title = event.title.toLowerCase()
    const matched = matchers.find((matcher) => title.includes(matcher.text))?.id
    const bin = matched ?? assigned.get(event.title)
    // Checked before bin: an event assigned by hand on the last import has no bin now
    if (seen.has(event.uid)) {
      known++
    } else if (bin === undefined) {
      unmatched.set(event.title, [...(unmatched.get(event.title) ?? []), event.date])
    } else {
      // A duplicate UID in one file would break the unique index
      seen.add(event.uid)
      const done = event.date < today ? localNoon(event.date) : null
      pickups.push({
        bin,
        date: event.date,
        ics_uid: event.uid,
        label:
          matched === undefined ? event.title.slice(prefix.length).trim() || event.title : null,
        put_out_at: done,
        put_back_at: done,
      })
    }
  }
  return {
    pickups,
    known,
    unmatched: [...unmatched].map(([title, dates]) => ({ title, dates })),
  }
}

function sharedStart(titles: readonly string[]): string {
  const first = titles[0]
  if (first === undefined || titles.length < 2) return ''
  let length = first.length
  for (const title of titles) {
    let same = 0
    while (same < length && title[same] === first[same]) same++
    length = same
  }
  return first.slice(0, first.lastIndexOf(' ', length - 1) + 1)
}
