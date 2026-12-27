import type { TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { shownPickups } from '../../src/lib/bins/shown.ts'
import {
  addCalendarDays,
  fromStoredDate,
  toCalendarDay,
  toStoredDate,
} from '../../src/lib/calendarDay.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { BINS_EVENING_HOUR, binsMessages } from '../../src/lib/push/bins.ts'
import { numberOrNull, orNull, pointInTime } from '../../src/lib/recordFields.ts'
import { enabledNow } from './modules.ts'
import { noteThenSend } from './push.ts'
import { everyQuarterHour } from './quarterHour.ts'

function warn(error: unknown) {
  console.warn(`bins: ${errorText(error)}`)
}

export async function sendBins(pb: TypedPocketBase) {
  const now = new Date()
  if (now.getHours() < BINS_EVENING_HOUR) return
  if (!(await enabledNow(pb)).includes('bins')) return
  const today = toCalendarDay(now)
  const day = toStoredDate(today)
  const [pickups, binRecords, people, sent, devices] = await Promise.all([
    pb.collection('bin_pickups').getFullList({
      filter: pb.filter('(date = {:today} || date = {:tomorrow}) && cancelled = false', {
        today: day,
        tomorrow: toStoredDate(addCalendarDays(today, 1)),
      }),
    }),
    pb.collection('bins').getFullList({ fields: 'id,name,color,size_l,interval_days' }),
    pb.collection('users').getFullList({ fields: 'id,notify_types' }),
    pb.collection('sent_notifications').getFullList({
      filter: pb.filter('(kind = "bins_out" || kind = "bins_back") && day = {:day}', { day }),
    }),
    pb.collection('push_subscriptions').getFullList(),
  ])
  const bins = binRecords.map((bin) => ({
    ...bin,
    size_l: numberOrNull(bin.size_l),
    interval_days: numberOrNull(bin.interval_days),
  }))
  const messages = binsMessages(
    shownPickups(pickups, bins).map((pickup) => ({
      bin: pickup.bin,
      date: fromStoredDate(pickup.date),
      label: orNull(pickup.label),
      put_out_at: pointInTime(pickup.put_out_at),
      put_back_at: pointInTime(pickup.put_back_at),
    })),
    bins,
    today,
  )
  for (const person of people.filter(({ notify_types }) => notify_types.includes('bins'))) {
    const own = devices.filter((device) => device.user === person.id)
    const due = messages.filter(
      (message) =>
        !sent.some((record) => record.user === person.id && record.kind === message.kind),
    )
    if (own.length === 0 || due.length === 0) continue
    await noteThenSend(
      pb,
      due.map(({ kind }) => ({ user: person.id, kind, key: '', day })),
      due.map(({ body }) => ({ devices: own, message: { body, url: '/bins' } })),
    ).catch(warn)
  }
}

export function watchBins(pb: TypedPocketBase) {
  everyQuarterHour(() => sendBins(pb), warn)
}
