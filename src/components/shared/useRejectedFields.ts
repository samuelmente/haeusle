import { useState } from 'react'
import { settleRejected } from '@/lib/rejectedFields'

export function useRejectedFields<Field extends string, Shown extends Field = Field>(
  problems: Record<Shown, string>,
) {
  const [rejected, setRejected] = useState<readonly Field[]>([])

  const errorOf = (field: Shown) => (rejected.includes(field) ? problems[field] : undefined)
  const settle = (checked: readonly string[], wrong: readonly Field[]) =>
    setRejected((current) => settleRejected(current, checked, wrong))

  return { rejected, errorOf, settle, replace: setRejected }
}
