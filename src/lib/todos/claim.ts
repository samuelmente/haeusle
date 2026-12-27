import type { CalendarDay } from '@/lib/calendarDay'
import { isClaimedToday } from './order'

export type ClaimableTodo = {
  claimed_by: string | null
  claimed_on: CalendarDay | null
}

export type Claim<P> = { by: 'self' } | { by: 'other'; person: P }

export function todoClaim<P extends { id: string }>(
  todo: ClaimableTodo,
  me: string,
  people: readonly P[],
  today: CalendarDay,
): Claim<P> | null {
  if (todo.claimed_by === null || !isClaimedToday(todo, today)) return null
  if (todo.claimed_by === me) return { by: 'self' }
  const person = people.find((candidate) => candidate.id === todo.claimed_by)
  return person ? { by: 'other', person } : null
}

export type LiveClaimChange = 'add' | 'drop' | 'keep'

export function liveClaimChange(
  before: ClaimableTodo | undefined,
  after: ClaimableTodo | null,
  me: string,
  today: CalendarDay,
): LiveClaimChange {
  if (
    after === null ||
    after.claimed_by === null ||
    after.claimed_by === me ||
    !isClaimedToday(after, today)
  )
    return 'drop'
  const shown =
    before !== undefined && before.claimed_by === after.claimed_by && isClaimedToday(before, today)
  return shown ? 'keep' : 'add'
}
