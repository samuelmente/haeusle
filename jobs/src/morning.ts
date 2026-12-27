import { format } from 'date-fns'
import type {
  SentNotificationsResponse,
  TypedPocketBase,
  UsersResponse,
} from '../../src/data/pocketbase-types.ts'
import {
  fromStoredDate,
  fromStoredDateOrNull,
  toCalendarDay,
  toStoredDate,
  type CalendarDay,
} from '../../src/lib/calendarDay.ts'
import { errorText } from '../../src/lib/errorText.ts'
import {
  DEFAULT_MORNING_TIME,
  morningItems,
  morningText,
  sentOnce,
  unsentItems,
  type MorningData,
  isOnceKind,
  ONCE_KINDS,
  type SentOnce,
} from '../../src/lib/push/morning.ts'
import { numberOrNull, orNull, pointInTime } from '../../src/lib/recordFields.ts'
import type { ModuleKey } from '../../src/lib/modules.ts'
import { enabledNow } from './modules.ts'
import { noteThenSend, type SubscriptionRecord } from './push.ts'
import { everyQuarterHour } from './quarterHour.ts'
import { contract } from './renewals.ts'

function warn(error: unknown) {
  console.warn(`morning: ${errorText(error)}`)
}

async function lastPickups(pb: TypedPocketBase, bins: readonly { id: string }[]) {
  const lasts = await Promise.all(
    bins.map(async (bin) => {
      const { items } = await pb.collection('bin_pickups').getList(1, 1, {
        sort: '-date',
        filter: pb.filter('bin = {:bin} && cancelled = false', { bin: bin.id }),
        fields: 'bin,date',
        skipTotal: true,
      })
      return items
    }),
  )
  return lasts.flat()
}

async function readData(pb: TypedPocketBase, enabled: readonly ModuleKey[]): Promise<MorningData> {
  const on = (key: ModuleKey) => enabled.includes(key)
  const [todos, tasks, contracts, allBins, deliveries] = await Promise.all([
    pb.collection('todos').getFullList({ filter: 'completed_at = "" && due_date != ""' }),
    pb.collection('recurring_tasks').getFullList({ fields: 'id,lead_days' }),
    pb.collection('recurring_costs').getFullList({ filter: 'contract_end != ""' }),
    pb.collection('bins').getFullList({ fields: 'id,name,interval_days' }),
    pb
      .collection('shopping_items')
      .getFullList({ filter: 'status = "ordered" && delivery_date != ""' }),
  ])
  const bins = (on('bins') ? allBins : []).map((bin) => ({
    id: bin.id,
    name: bin.name,
    interval_days: numberOrNull(bin.interval_days),
  }))
  // Only the last pickup of each bin matters for the calendar notice
  const pickups = await lastPickups(
    pb,
    bins.filter((bin) => bin.interval_days === null),
  )
  // What a module that is off would add stays out, its todos count as plain todos
  return {
    todos: todos.map((todo) => ({
      id: todo.id,
      title: todo.title,
      due_date: fromStoredDateOrNull(todo.due_date),
      assignee: orNull(todo.assignee),
      recurring_task: on('recurring') ? orNull(todo.recurring_task) : null,
      completed_at: pointInTime(todo.completed_at),
    })),
    tasks,
    contracts: (on('costs') ? contracts : []).map((record) => ({
      id: record.id,
      title: record.title,
      replaces: orNull(record.replaces),
      ...contract(record),
    })),
    bins,
    pickups: pickups.map((pickup) => ({
      bin: pickup.bin,
      date: fromStoredDate(pickup.date),
    })),
    deliveries: (on('shopping') ? deliveries : []).map((delivery) => ({
      status: delivery.status,
      delivery_date: fromStoredDateOrNull(delivery.delivery_date),
    })),
  }
}

type Person = Pick<UsersResponse, 'id' | 'notify_types'>

type Morning = {
  data: MorningData
  devices: readonly SubscriptionRecord[]
  sent: readonly SentNotificationsResponse[]
  today: CalendarDay
}

async function sendMorning(pb: TypedPocketBase, person: Person, morning: Morning) {
  const { data, devices, sent, today } = morning
  const once = sent.flatMap((record): SentOnce[] =>
    record.user === person.id && isOnceKind(record.kind)
      ? [{ kind: record.kind, key: record.key }]
      : [],
  )
  const items = unsentItems(morningItems(data, person.id, today), person.notify_types, once)
  const day = toStoredDate(today)
  const body = morningText(items, today)
  await noteThenSend(
    pb,
    [
      { user: person.id, kind: 'morning', key: '', day },
      ...items
        .flatMap((item) => sentOnce(item) ?? [])
        .map((once) => ({ user: person.id, ...once, day })),
    ],
    body === '' ? [] : [{ devices, message: { body, url: '/' } }],
  )
}

const sentFilter = `(kind = "morning" && day = {:day}) || ${ONCE_KINDS.map((kind) => `kind = "${kind}"`).join(' || ')}`

export async function sendMornings(pb: TypedPocketBase) {
  const now = new Date()
  const time = format(now, 'HH:mm')
  const today = toCalendarDay(now)
  const [people, sent, devices] = await Promise.all([
    pb.collection('users').getFullList({ fields: 'id,notify_time,notify_types' }),
    pb.collection('sent_notifications').getFullList({
      filter: pb.filter(sentFilter, { day: toStoredDate(today) }),
    }),
    pb.collection('push_subscriptions').getFullList(),
  ])
  const devicesOf = (person: Person) => devices.filter((device) => device.user === person.id)
  // Without a device the morning waits, or a deadline would count as sent
  const due = people.filter(
    (person) =>
      (person.notify_time || DEFAULT_MORNING_TIME) <= time &&
      devicesOf(person).length > 0 &&
      !sent.some((record) => record.user === person.id && record.kind === 'morning'),
  )
  if (due.length === 0) return
  const data = await readData(pb, await enabledNow(pb))
  for (const person of due) {
    await sendMorning(pb, person, { data, devices: devicesOf(person), sent, today }).catch(warn)
  }
}

export function watchMorning(pb: TypedPocketBase) {
  everyQuarterHour(() => sendMornings(pb), warn)
}
