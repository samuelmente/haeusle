import { differenceInCalendarDays, parseISO } from 'date-fns'
import { calendarGaps, gapNotices } from '../bins/calendar.ts'
import type { Pickup } from '../bins/pickup.ts'
import { addCalendarDays, type CalendarDay } from '../calendarDay.ts'
import { byDay } from '../compare.ts'
import { contractLine, type Contract } from '../costs/contract.ts'
import { counted } from '../counted.ts'
import type { ShoppingStatus } from '../shopping/order.ts'

// An empty notify_time means this
export const DEFAULT_MORNING_TIME = '07:30'

export type MorningTodo = {
  id: string
  title: string
  due_date: CalendarDay | null
  assignee: string | null
  recurring_task: string | null
  completed_at: string | null
}

type MorningTask = {
  id: string
  lead_days: number
}

export type MorningContract = Contract & { id: string; title: string; replaces: string | null }

type MorningBin = { id: string; name: string; interval_days: number | null }

type MorningDelivery = {
  status: ShoppingStatus
  delivery_date: CalendarDay | null
}

export type MorningData = {
  todos: readonly MorningTodo[]
  tasks: readonly MorningTask[]
  contracts: readonly MorningContract[]
  bins: readonly MorningBin[]
  pickups: readonly Pick<Pickup, 'bin' | 'date'>[]
  deliveries: readonly MorningDelivery[]
}

// key is set only on what is sent once, todos and deliveries come every morning
export type MorningItem =
  | { type: 'todos'; key: null }
  | { type: 'recurring_tasks'; key: null; title: string; due: CalendarDay }
  | { type: 'deadlines'; key: string; previousKey: string | null; text: string }
  | { type: 'bins'; key: string; name: string; last: CalendarDay | null }
  | { type: 'deliveries'; key: null }

const isOpenFor = (todo: MorningTodo, person: string) =>
  todo.completed_at === null && (todo.assignee === null || todo.assignee === person)

function leadDays(todo: MorningTodo, tasks: readonly MorningTask[]): number {
  return tasks.find((task) => task.id === todo.recurring_task)?.lead_days ?? 0
}

function todoItem(
  todo: MorningTodo,
  tasks: readonly MorningTask[],
  today: CalendarDay,
): MorningItem[] {
  const due = todo.due_date
  if (due === null || addCalendarDays(due, -leadDays(todo, tasks)) > today) return []
  if (todo.recurring_task === null) return [{ type: 'todos', key: null }]
  return [{ type: 'recurring_tasks', key: null, title: todo.title, due }]
}

function deadlineItem(contract: MorningContract, today: CalendarDay) {
  const line = contractLine(contract, today)
  if (!line?.soon) return []
  const keyOf = (id: string) => `${id}:${contract.contract_end}`
  return [
    {
      type: 'deadlines',
      key: keyOf(contract.id),
      // A new amount carries on the contract under a new id
      previousKey: contract.replaces === null ? null : keyOf(contract.replaces),
      text: `${contract.title} ${line.text}`,
    } as const,
  ]
}

function calendarItems(data: MorningData, today: CalendarDay) {
  return calendarGaps(data.bins, data.pickups, today).map(
    ({ bin, last }) =>
      ({
        type: 'bins',
        key: `calendar:${bin.id}:${last ?? 'none'}`,
        name: bin.name,
        last,
      }) as const,
  )
}

const arrivesToday = (delivery: MorningDelivery, today: CalendarDay) =>
  delivery.status === 'ordered' && delivery.delivery_date === today

export function morningItems(data: MorningData, person: string, today: CalendarDay): MorningItem[] {
  return [
    ...data.todos
      .filter((todo) => isOpenFor(todo, person))
      .flatMap((todo) => todoItem(todo, data.tasks, today)),
    ...data.contracts.flatMap((contract) => deadlineItem(contract, today)),
    ...calendarItems(data, today),
    ...data.deliveries
      .filter((delivery) => arrivesToday(delivery, today))
      .map(() => ({ type: 'deliveries', key: null }) as const),
  ]
}

function when(due: CalendarDay, today: CalendarDay): string {
  const days = differenceInCalendarDays(parseISO(due), parseISO(today))
  if (days < 0) return 'überfällig'
  if (days === 0) return 'heute'
  if (days === 1) return 'morgen'
  return `in ${days} Tagen`
}

export function morningText(items: readonly MorningItem[], today: CalendarDay): string {
  const todos = items.filter((item) => item.type === 'todos')
  const tasks = items
    .filter((item) => item.type === 'recurring_tasks')
    .toSorted((a, b) => byDay(a.due, b.due))
  const deadlines = items.flatMap((item) => (item.type === 'deadlines' ? item.text : []))
  const bins = items.filter((item) => item.type === 'bins')
  const deliveries = items.filter((item) => item.type === 'deliveries')
  return [
    counted(todos.length, 'Todo fällig', 'Todos fällig'),
    ...tasks.map((task) => `${task.title} ${when(task.due, today)}`),
    ...deadlines,
    ...gapNotices(bins, today),
    counted(deliveries.length, 'Lieferung heute', 'Lieferungen heute'),
  ]
    .filter((part) => part !== null)
    .join(', ')
}

// sent_notifications names the kinds after the message, notify_types after the switch
const onceKinds = { deadlines: 'notice', bins: 'bin_calendar' } as const

type OnceKind = (typeof onceKinds)[keyof typeof onceKinds]

export type SentOnce = { kind: OnceKind; key: string }

export const ONCE_KINDS: readonly OnceKind[] = Object.values(onceKinds)

export function isOnceKind(kind: string): kind is OnceKind {
  return (ONCE_KINDS as readonly string[]).includes(kind)
}

export function sentOnce(item: MorningItem): SentOnce | null {
  if (item.type !== 'deadlines' && item.type !== 'bins') return null
  return { kind: onceKinds[item.type], key: item.key }
}

export function unsentItems(
  items: readonly MorningItem[],
  types: readonly string[],
  sent: readonly SentOnce[],
): MorningItem[] {
  return items.filter((item) => {
    const once = sentOnce(item)
    const previousKey = item.type === 'deadlines' ? item.previousKey : null
    const done =
      once !== null &&
      sent.some(({ kind, key }) => kind === once.kind && (key === once.key || key === previousKey))
    return types.includes(item.type) && !done
  })
}
