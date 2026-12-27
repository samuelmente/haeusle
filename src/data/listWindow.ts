import { useState } from 'react'
import { queryOptions, useQuery } from '@tanstack/react-query'
import { ClientResponseError, type RecordService } from 'pocketbase'
import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import { isUnreachable, markUnreachable } from './connection'
import { pb } from './pocketbase'
import { queryClient } from './queryClient'
import type { WriteCollection } from './queuedWrite'
import { changesTo, sessionNow } from './saveChange'

type Reach = { since: string; day: CalendarDay }

type Kept = { ids: string[]; day: CalendarDay }

const OLDER_PAGE = 50

type ListWindowOptions<R, T, At extends string> = {
  collection: {
    collection: WriteCollection
    queryKey: string[]
    records: RecordService<R>
    fromRecord: (record: R) => T
    listFrom: (records: R[]) => T[]
    applyEvent: (action: string, ...entries: T[]) => void
  }
  open: string
  done: string
  doneAt: At
  recentSince: (today: CalendarDay) => CalendarDay
  inProjects: boolean
}

export function listWindow<
  R extends { id: string } & Record<At, string>,
  T extends { id: string },
  At extends string,
>({ collection, open, done, doneAt, recentSince, inProjects }: ListWindowOptions<R, T, At>) {
  const { collection: name, queryKey, records, fromRecord, listFrom, applyEvent } = collection
  // Kept separately, or the next list fetch would drop them again
  const keptKey = [`kept-${name}`]
  const keptProjectsKey = [`kept-${name}-projects`]
  const reachKey = [`${name}-reach`]

  // UTC midnight is precise enough for a window of days
  const since = () => {
    const today = toCalendarDay(new Date())
    const reach = queryClient.getQueryData<Reach>(reachKey)
    return reach?.day === today ? reach.since : `${recentSince(today)} 00:00:00.000Z`
  }

  // Like the reach, or the ids would pile up for as long as the cache lives
  const keptToday = (key: string[]) => {
    const kept = queryClient.getQueryData<Kept>(key)
    return kept?.day === toCalendarDay(new Date()) ? kept.ids : []
  }

  const keep = (key: string[], id: string) => {
    const ids = keptToday(key)
    queryClient.setQueryData<Kept>(key, {
      ids: ids.includes(id) ? ids : [...ids, id],
      day: toCalendarDay(new Date()),
    })
  }

  // Asked again after a change or midnight on the way, or the older answer would win. Checked and
  // taken in one go, or another answer could land in between. Undefined once the session ended
  const current = async <A, B>(
    fetch: () => Promise<A>,
    take: (answer: A) => B,
  ): Promise<B | undefined> => {
    const inSession = sessionNow()
    for (;;) {
      const seen = { changes: changesTo(name), day: toCalendarDay(new Date()) }
      let answer: A
      try {
        answer = await fetch()
      } catch (error) {
        // A failure of the ended session says nothing about the connection of the next
        if (inSession()) throw error
        return undefined
      }
      if (!inSession()) return undefined
      if (changesTo(name) === seen.changes && toCalendarDay(new Date()) === seen.day) {
        return take(answer)
      }
    }
  }

  const filter = () =>
    [
      pb.filter(`(${open}) || ${doneAt} >= {:since}`, { since: since() }),
      // Without the check for an empty relation, entries without a project would match too
      ...(inProjects ? ['(project != "" && project.status != "done")'] : []),
      ...keptToday(keptKey).map((id) => pb.filter('id = {:id}', { id })),
      ...keptToday(keptProjectsKey).map((id) => pb.filter('project = {:id}', { id })),
    ].join(' || ')

  const query = queryOptions({
    queryKey,
    queryFn: async () => listFrom(await records.getFullList({ sort: 'created', filter: filter() })),
  })

  const olderQuery = (id: string) =>
    queryOptions({
      queryKey: ['older', name, id],
      queryFn: async () => {
        const found = await current(
          () =>
            records.getOne(id).catch((error: unknown) => {
              if (error instanceof ClientResponseError && error.status === 404) return null
              throw error
            }),
          (record) => {
            if (record === null) return false
            // Update the kept ids first: applyEvent may trigger a fetch that must include it
            keep(keptKey, id)
            applyEvent('update', fromRecord(record))
            return true
          },
        )
        return found ?? false
      },
      staleTime: 0,
    })

  // For a done project, the others are always in the list
  const projectQuery = (project: string) =>
    queryOptions({
      queryKey: ['project', name, project],
      queryFn: async () => {
        await current(
          () => records.getFullList({ filter: pb.filter('project = {:project}', { project }) }),
          (list) => {
            // Like olderQuery, keep the project before applyEvent
            keep(keptProjectsKey, project)
            applyEvent('update', ...list.map(fromRecord))
          },
        )
        return null
      },
      staleTime: 0,
    })

  const loadOlder = async (): Promise<boolean> => {
    try {
      const more = await current(
        () =>
          records.getList(1, OLDER_PAGE, {
            filter: pb.filter(`(${done}) && ${doneAt} < {:since}`, { since: since() }),
            sort: `-${doneAt}`,
            skipTotal: true,
          }),
        ({ items }) => {
          const oldest = items.at(-1)
          if (oldest === undefined) return false
          // Update the reach first: applyEvent may trigger a fetch that must go back this far
          queryClient.setQueryData<Reach>(reachKey, {
            since: oldest[doneAt],
            day: toCalendarDay(new Date()),
          })
          applyEvent('update', ...items.map(fromRecord))
          return items.length === OLDER_PAGE
        },
      )
      return more ?? false
    } catch (error) {
      if (!isUnreachable(error)) throw error
      markUnreachable()
      return true
    }
  }

  return { query, olderQuery, projectQuery, loadOlder }
}

type OlderQuery = ReturnType<typeof listWindow>['olderQuery']

// Null once the entry is gone, undefined while it loads. Missing from the list may also mean dropped from the window at midnight
export function useListedEntry<T extends { id: string }>(
  entries: readonly T[],
  id: string,
  olderQuery: OlderQuery,
): T | null | undefined {
  const listed = entries.find((entry) => entry.id === id)
  const [seen, setSeen] = useState(listed)
  if (listed !== undefined && listed !== seen) setSeen(listed)
  // Without suspending: the nearest boundary would blank the whole app until the answer
  const { data: found } = useQuery({
    ...olderQuery(id),
    enabled: listed === undefined,
    // Thrown like a suspense query, or a failed fetch without a seen entry would leave the page empty
    throwOnError: (_error, query) => seen === undefined && query.state.data === undefined,
  })
  if (listed === undefined && found === false) return null
  return listed ?? seen
}
