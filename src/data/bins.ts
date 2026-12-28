import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import type { BinsCardRow } from '@/lib/bins/cardRows'
import type { NewPickup, TitleChoice } from '@/lib/bins/ics'
import { isManualPickup, manualUid } from '@/lib/bins/manual'
import { shownPickups } from '@/lib/bins/shown'
import { missedPickups, takeAwayChanges } from '@/lib/bins/takeAway'
import { localNoon, toCalendarDay, toStoredDate, type CalendarDay } from '@/lib/calendarDay'
import { sortByName } from '@/lib/names'
import { orEmpty, orNull } from '@/lib/recordFields'
import { recentSince } from '@/lib/recent'
import { useAuth } from './auth'
import { binToRecord, pickupToRecord } from './binRecord'
import { collections } from './collections'
import type { BinsColorOptions } from './pocketbase-types'
import { pb } from './pocketbase'
import { queryClient } from './queryClient'
import { newRecordId } from './recordId'
import { saveChanges } from './saveChange'

export type Bin = {
  id: string
  name: string
  color: BinsColorOptions
  size_l: number | null
  match_text: string
  interval_days: number | null
  last_taken_at: string | null
  previous_taken_at: string | null
  recurring_cost: string | null
}

export type BinPickup = NewPickup & {
  id: string
  cancelled: boolean
  put_out_by: string | null
  put_back_by: string | null
}

// Must match the bins migration
export const binLimits = { name: 50, match_text: 50 } as const

export type Emptying = 'pickup' | 'take_away'

export type BinChanges = Partial<Omit<Bin, 'id' | 'last_taken_at' | 'previous_taken_at'>>

export function emptyBin(given: Pick<Bin, 'id' | 'name' | 'color'>): Bin {
  return {
    ...given,
    size_l: null,
    match_text: '',
    interval_days: null,
    last_taken_at: null,
    previous_taken_at: null,
    recurring_cost: null,
  }
}

export const binsQuery = queryOptions({
  queryKey: collections.bins.queryKey,
  queryFn: collections.bins.list,
  select: sortByName,
})

// The list on screen can miss a bin that was saved just before the page was opened again
export const loadBins = () => queryClient.fetchQuery({ ...binsQuery, staleTime: 0 })

// Includes older pickups whose bins were never put back, pickupTasks needs them
export const pickupsQuery = queryOptions({
  queryKey: collections.bin_pickups.queryKey,
  queryFn: async () => {
    const since = toStoredDate(recentSince(toCalendarDay(new Date())))
    const records = await collections.bin_pickups.records.getFullList({
      sort: 'date',
      filter: pb.filter('(date >= {:since} || put_back_at = "") && cancelled = false', {
        since,
      }),
    })
    return collections.bin_pickups.listFrom(records)
  },
})

export function useBins() {
  const { data: bins } = useSuspenseQuery(binsQuery)
  const { data: allPickups } = useSuspenseQuery(pickupsQuery)
  const { userId: me } = useAuth()
  const pickups = shownPickups(allPickups, bins)

  const updateBin = (id: string, changes: BinChanges) =>
    saveChanges([collections.bins.update(id, changes)])

  const addBin = (name: string) => {
    saveChanges([collections.bins.create(emptyBin({ id: newRecordId(), name, color: 'grey' }))])
  }

  return {
    bins,
    pickups,
    addBin,
    updateBin,
    // Pickups that passed while the bin was taken away count as done, like past ones of an import
    setEmptying: (id: string, emptying: Emptying) => {
      if (emptying === 'take_away') {
        updateBin(id, { interval_days: 7 })
        return
      }
      saveChanges([
        collections.bins.update(id, { interval_days: null }),
        ...missedPickups(allPickups, id, toCalendarDay(new Date())).map((pickup) => {
          const done = localNoon(pickup.date)
          return collections.bin_pickups.update(pickup.id, { put_out_at: done, put_back_at: done })
        }),
      ])
    },
    deleteBin: (id: string) => saveChanges([collections.bins.remove(id)]),
    addPickup: (bin: string, date: CalendarDay) => {
      const id = newRecordId()
      const pickup: BinPickup = {
        id,
        bin,
        date,
        ics_uid: manualUid(id),
        label: null,
        put_out_at: null,
        put_back_at: null,
        put_out_by: null,
        put_back_by: null,
        cancelled: false,
      }
      saveChanges([collections.bin_pickups.create(pickup)])
    },
    movePickup: (id: string, date: CalendarDay) =>
      saveChanges([collections.bin_pickups.update(id, { date })]),
    // An imported pickup stays as cancelled, or the next import would bring it back
    deletePickup: (pickup: BinPickup) =>
      saveChanges([
        isManualPickup(pickup)
          ? collections.bin_pickups.remove(pickup.id)
          : collections.bin_pickups.update(pickup.id, { cancelled: true }),
      ]),
    setDone: (kind: BinsCardRow['kind'], ids: readonly string[], done: boolean) => {
      const now = new Date()
      if (kind === 'take_away') {
        saveChanges(
          bins
            .filter((bin) => ids.includes(bin.id))
            .map((bin) => collections.bins.update(bin.id, takeAwayChanges(bin, done, now))),
        )
        return
      }
      const at = done ? now.toISOString() : null
      const by = done ? me : null
      saveChanges(
        ids.map((id) => {
          if (kind === 'put_out')
            return collections.bin_pickups.update(id, { put_out_at: at, put_out_by: by })
          return collections.bin_pickups.update(id, { put_back_at: at, put_back_by: by })
        }),
      )
    },
  }
}

export async function loadKnownUids(): Promise<Set<string>> {
  const records = await collections.bin_pickups.records.getFullList({ fields: 'ics_uid' })
  return new Set(records.map((record) => record.ics_uid))
}

export async function loadTitleChoices(): Promise<Map<string, TitleChoice>> {
  const records = await pb.collection('bin_titles').getFullList()
  return new Map(
    records.map(({ title, bin, label }) => [title, { bin: orNull(bin), label: orNull(label) }]),
  )
}

export type CalendarImport = {
  newBins: readonly Bin[]
  titles: readonly (TitleChoice & { title: string })[]
  pickups: readonly NewPickup[]
}

// A new bin keeps its id over every try, so a second one finds what a lost answer had saved
export async function importCalendar({ newBins, titles, pickups }: CalendarImport): Promise<void> {
  try {
    await saveBinsAndTitles(newBins, titles)
  } finally {
    if (newBins.length > 0) await queryClient.invalidateQueries({ queryKey: binsQuery.queryKey })
  }
  await importPickups(pickups)
}

async function saveBinsAndTitles(
  newBins: CalendarImport['newBins'],
  titles: CalendarImport['titles'],
): Promise<void> {
  if (newBins.length === 0 && titles.length === 0) return
  const [savedBins, savedTitles] = await Promise.all([
    pb.collection('bins').getFullList({ fields: 'id,name' }),
    pb.collection('bin_titles').getFullList(),
  ])
  const binNames = new Map(savedBins.map(({ id, name }) => [id, name]))
  const titleIds = new Map(savedTitles.map(({ title, id }) => [title, id]))
  const batch = pb.createBatch()
  // The index checks each write, so a name one bin passes on to another has to be free first
  for (const { id, name } of newBins) {
    if (binNames.has(id) && binNames.get(id) !== name)
      batch.collection('bins').update(id, { name: id })
  }
  for (const { id, ...bin } of newBins) {
    // Only what the import asks for, the rest can have changed since
    if (binNames.has(id)) batch.collection('bins').update(id, { name: bin.name, color: bin.color })
    else batch.collection('bins').create({ id, ...binToRecord(bin) })
  }
  for (const { title, bin, label } of titles) {
    const body = { title, bin: orEmpty(bin), label: orEmpty(label) }
    const id = titleIds.get(title)
    if (id === undefined) batch.collection('bin_titles').create(body)
    else batch.collection('bin_titles').update(id, body)
  }
  await batch.send()
}

// Must match the batch and the bin_pickups:create rate limit migrations
const importLimits = { batchSize: 200, windowMs: 5_000 } as const

// Bypasses the saveChange queue. Asks for known pickups again, a failed import keeps its saved blocks
export async function importPickups(pickups: readonly NewPickup[]): Promise<void> {
  const known = await loadKnownUids()
  const fresh = pickups.filter((pickup) => !known.has(pickup.ics_uid))
  try {
    for (let start = 0; start < fresh.length; start += importLimits.batchSize) {
      if (start > 0) await new Promise((resolve) => setTimeout(resolve, importLimits.windowMs))
      const batch = pb.createBatch()
      for (const pickup of fresh.slice(start, start + importLimits.batchSize))
        batch.collection('bin_pickups').create(pickupToRecord(pickup))
      await batch.send()
    }
  } finally {
    await queryClient.invalidateQueries({ queryKey: pickupsQuery.queryKey })
  }
}
