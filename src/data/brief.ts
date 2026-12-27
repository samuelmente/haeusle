import { useState, useSyncExternalStore } from 'react'
import { queryOptions, skipToken, useQuery } from '@tanstack/react-query'
import { addDays } from 'date-fns'
import { subscribeToTurns } from '@/hooks/clock'
import { useMinute } from '@/hooks/useMinute'
import { useOpenedAt } from '@/hooks/useOpenedAt'
import { briefStart, dailyBrief, dayStart, type Brief, type BriefEntries } from '@/lib/brief/brief'
import { backText, briefView, type BriefView } from '@/lib/brief/view'
import { toCalendarDay, toStoredDate } from '@/lib/calendarDay'
import type { ModuleKey } from '@/lib/modules'
import { collections } from './collections'
import { pb } from './pocketbase'
import type {
  BinPickupsResponse,
  BinsResponse,
  ProjectsIconOptions,
  UsersCompanionOptions,
} from './pocketbase-types'
import { usePeople } from './people'
import { queryClient } from './queryClient'
import { newRecordId } from './recordId'
import { refetchOvertaken, saveChanges, withPendingWrites } from './saveChange'
import { useModules } from './settings'
import type { Thanks } from './thanksRecord'

const subscribeToDays = subscribeToTurns(() => addDays(dayStart(new Date()), 1))

function useBriefStart(lastBrief: string | null): number | null {
  return useSyncExternalStore(
    subscribeToDays,
    () =>
      briefStart(lastBrief === null ? null : new Date(lastBrief), new Date())?.getTime() ?? null,
  )
}

async function readEntries(
  me: string,
  start: Date,
  enabled: readonly ModuleKey[],
): Promise<Omit<BriefEntries<ProjectsIconOptions>, 'thanks'> & { thanks: Thanks[] }> {
  const done = pb.filter('completed_at >= {:since} && completed_by != {:me}', { since: start, me })
  const ifOn = <T>(key: ModuleKey, read: () => Promise<T[]>) =>
    enabled.includes(key) ? read() : Promise.resolve([])
  const [todos, projects, shopping, pickups, thanks] = await Promise.all([
    collections.todos.records.getFullList({ filter: done }),
    ifOn('projects', () => collections.projects.records.getFullList({ filter: done })),
    ifOn('shopping', () =>
      collections.shopping_items.records.getFullList({
        filter: pb.filter('arrived_at >= {:since} || ordered_at >= {:day}', {
          since: start,
          day: toStoredDate(toCalendarDay(start)),
        }),
      }),
    ),
    ifOn('bins', () =>
      collections.bin_pickups.records.getFullList<
        BinPickupsResponse<{ bin: Pick<BinsResponse, 'name'> }>
      >({
        filter: pb.filter(
          '(put_out_at >= {:since} || put_back_at >= {:since}) && cancelled = false',
          {
            since: start,
          },
        ),
        expand: 'bin',
      }),
    ),
    collections.thanks.records.getFullList({
      filter: pb.filter('to = {:me} && delivered_at = ""', { me }),
    }),
  ])
  return {
    todos: todos.map(collections.todos.fromRecord),
    projects: projects.map(collections.projects.fromRecord),
    shopping: shopping.map(collections.shopping_items.fromRecord),
    pickups: pickups.map((record) => ({
      ...collections.bin_pickups.fromRecord(record),
      bin: record.expand.bin.name,
    })),
    thanks: thanks.map(collections.thanks.fromRecord),
  }
}

const briefQuery = (
  me: string,
  lastBrief: string | null,
  start: number | null,
  enabled: readonly ModuleKey[],
) =>
  queryOptions({
    queryKey: ['brief', me, start, enabled],
    queryFn:
      start === null
        ? skipToken
        : async (): Promise<LoadedBriefs> => {
            // Becomes brief_seen_at, so taken before the reads: what someone does during them still counts for the next brief
            const now = new Date()
            const entries = await readEntries(me, new Date(start), enabled)
            const since = lastBrief === null ? null : new Date(lastBrief)
            const briefs = dailyBrief(entries, me, since, now)
            if (briefs.length === 0) return { briefs: [], now }
            // Waiting ones count too, read before the server: one landing in between is in neither otherwise
            const waiting = withPendingWrites<Thanks>('thanks', [])
            const stored = await collections.thanks.records.getFullList({
              // This brief comes at 5:00 the day after the last one, an earlier thank you was for that one
              filter: pb.filter('from = {:me} && created >= {:since}', {
                me,
                since: addDays(new Date(start), 1),
              }),
            })
            const sent = [...stored.map(collections.thanks.fromRecord), ...waiting]
            return {
              briefs: briefs.map((brief) => ({
                brief,
                thanks: entries.thanks.filter((thanks) => thanks.from === brief.from),
                thanked: sent.some((thanks) => thanks.to === brief.from),
              })),
              now,
            }
          },
    refetchOnMount: 'always',
  })

type LoadedBriefs = {
  briefs: { brief: Brief<ProjectsIconOptions>; thanks: Thanks[]; thanked: boolean }[]
  now: Date
}

const markThanked = (loaded: LoadedBriefs, to: string): LoadedBriefs => ({
  ...loaded,
  briefs: loaded.briefs.map((entry) =>
    entry.brief.from === to ? { ...entry, thanked: true } : entry,
  ),
})

type BriefValue = {
  from: string
  view: BriefView<ProjectsIconOptions>
  companion: UsersCompanionOptions
  waiting: boolean
  back: string
  thanked: boolean
  close: () => void
  later: () => void
  thank: () => void
}

const LATER_MS = 60 * 60 * 1000

export function useBrief(): BriefValue | null {
  const { people, me, signedInPerson } = usePeople()
  const lastBrief = signedInPerson.brief_seen_at
  const laterUntil = signedInPerson.brief_later_until
  const start = useBriefStart(lastBrief)
  const openedAt = useOpenedAt()
  const minute = useMinute()
  const { enabled } = useModules()
  const query = briefQuery(me, lastBrief, start, enabled)
  const { data: loaded } = useQuery(query)
  // Only the last letter sets brief_seen_at, so the stack stays as loaded at the first close: what comes later for a closed letter would count as seen
  const [stack, setStack] = useState<{
    me: string
    start: number | null
    loaded: LoadedBriefs
    closed: readonly string[]
  } | null>(null)
  // Someone removed meanwhile takes their thank you along, delivering it would fail the whole save
  const hasSender = ({ brief }: LoadedBriefs['briefs'][number]) =>
    people.some(({ id }) => id === brief.from)
  // Without a letter left to close, holding on to the stack would hide every later brief
  const begun =
    stack?.me === me &&
    stack.start === start &&
    stack.loaded.briefs.some(
      (entry) => hasSender(entry) && !stack.closed.includes(entry.brief.from),
    )
      ? stack
      : null
  const data = begun?.loaded ?? loaded
  const closed = begun?.closed ?? []
  const letters = data?.briefs.filter(hasSender) ?? []
  const open = letters.filter(({ brief }) => !closed.includes(brief.from))
  const [current] = open
  if (data === undefined || current === undefined) return null
  const { brief } = current
  // Said on another device, only the later load knows
  const thanked =
    current.thanked ||
    loaded?.briefs.some((entry) => entry.brief.from === brief.from && entry.thanked) === true
  const { now } = data
  // Comes back by itself only when the app opens, not in the middle of using it
  const waiting = laterUntil !== null && new Date(laterUntil).getTime() > openedAt
  const from = people.find((person) => person.id === brief.from)
  // Unreachable: letters only holds senders in people. The throw only narrows the type
  if (from === undefined) throw new Error('The sender of the brief is missing from users')

  return {
    from: brief.from,
    view: briefView(
      brief,
      from.name,
      lastBrief === null ? null : new Date(lastBrief),
      new Date(now),
      {
        number: letters.length - open.length + 1,
        of: letters.length,
      },
    ),
    companion: from.companion,
    waiting,
    // Before Später the seat already shows the time it would name, so the text stays when the letter lands
    back: backText(
      waiting ? new Date(laterUntil) : new Date(new Date(minute).getTime() + LATER_MS),
    ),
    thanked,
    // Delivered only with the last letter, so a brief put off for later or reloaded still shows its thank you
    close: () => {
      if (open.length > 1) {
        setStack({ me, start, loaded: data, closed: [...closed, brief.from] })
        return
      }
      const seen = new Date(now).toISOString()
      saveChanges([
        collections.users.update(me, { brief_seen_at: seen, brief_later_until: null }),
        ...letters.flatMap(({ thanks }) =>
          thanks.map(({ id }) => collections.thanks.update(id, { delivered_at: seen })),
        ),
      ])
    },
    later: () =>
      saveChanges([
        collections.users.update(me, {
          brief_later_until: new Date(Date.now() + LATER_MS).toISOString(),
        }),
      ]),
    thank: () => {
      saveChanges([
        collections.thanks.create({
          id: newRecordId(),
          from: me,
          to: brief.from,
          delivered_at: null,
        }),
      ])
      queryClient.setQueryData(
        query.queryKey,
        (before) => before && markThanked(before, brief.from),
      )
      setStack((before) => before && { ...before, loaded: markThanked(before.loaded, brief.from) })
      void refetchOvertaken(query.queryKey)
    },
  }
}
