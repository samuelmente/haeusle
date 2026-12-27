import type { DueLabel } from '@/lib/todos/dueLabel'
import type { BinsCardNext, BinsCardRow } from './cardRows'

export function binsStatus({
  rows,
  next,
}: {
  rows: readonly Pick<BinsCardRow, 'note' | 'done'>[]
  next: Pick<BinsCardNext, 'note'> | null
}): DueLabel {
  const open = rows.find((row) => !row.done)
  if (open !== undefined) return { label: open.note, urgent: true }
  return { label: next?.note ?? 'Keine kommenden Abfuhrtermine', urgent: false }
}
