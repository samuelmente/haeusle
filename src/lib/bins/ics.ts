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

// Without a bin the title is left out, without a label its pickups are named like the bin
export type TitleChoice = {
  bin: string | null
  label: string | null
}

export type ImportTitle = {
  title: string
  dates: CalendarDay[]
  choice: TitleChoice | null
  suggestedLabel: string
}

export type ImportPlan = {
  pickups: NewPickup[]
  known: number
  titles: ImportTitle[]
}

// Must match the bin_titles and bin_pickups migrations
export const labelLimit = 100

export function planImport(
  events: readonly IcsEvent[],
  bins: readonly ImportBin[],
  knownUids: ReadonlySet<string>,
  today: CalendarDay,
  choices: ReadonlyMap<string, TitleChoice> = new Map(),
): ImportPlan {
  const collected = bins.filter((bin) => bin.interval_days === null)
  const prefix = sharedStart([...new Set(events.map((event) => event.title))])
  const seen = new Set(knownUids)
  const titles = new Map<string, ImportTitle>()
  const pickups: NewPickup[] = []
  let known = 0
  for (const event of events) {
    // A duplicate UID in one file would break the unique index
    if (seen.has(event.uid)) {
      known++
      continue
    }
    seen.add(event.uid)
    const entry = titles.get(event.title) ?? {
      title: event.title,
      dates: [],
      choice: choiceFor(event.title, collected, choices),
      suggestedLabel: suggestLabel(event.title, prefix),
    }
    titles.set(event.title, entry)
    entry.dates.push(event.date)
    if (entry.choice === null || entry.choice.bin === null) continue
    const done = event.date < today ? localNoon(event.date) : null
    pickups.push({
      bin: entry.choice.bin,
      date: event.date,
      ics_uid: event.uid,
      label: entry.choice.label,
      put_out_at: done,
      put_back_at: done,
    })
  }
  return { pickups, known, titles: [...titles.values()] }
}

function suggestLabel(title: string, prefix: string): string {
  const name = title.slice(prefix.length).trim() || title.trim()
  return name.slice(0, labelLimit).trim()
}

function choiceFor(
  title: string,
  bins: readonly ImportBin[],
  choices: ReadonlyMap<string, TitleChoice>,
): TitleChoice | null {
  const choice = choices.get(title)
  if (choice !== undefined) {
    // The bin can be gone or taken away since, then the title needs a new choice
    if (choice.bin !== null && !bins.some((bin) => bin.id === choice.bin)) return null
    return { bin: choice.bin, label: choice.label || null }
  }
  // An empty match_text would match every title
  const matched = bins.find(
    (bin) => bin.match_text !== '' && title.toLowerCase().includes(bin.match_text.toLowerCase()),
  )
  return matched === undefined ? null : { bin: matched.id, label: null }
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
