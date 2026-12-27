import { cents, type Cents } from './money.ts'

export function orNull<T extends string>(value: T | ''): T | null {
  return value === '' ? null : value
}

// PocketBase stores an empty number field as 0
export function numberOrNull(value: number): number | null {
  return value === 0 ? null : value
}

export function centsOrNull(value: number): Cents | null {
  const amount = numberOrNull(value)
  return amount === null ? null : cents(amount)
}

// PocketBase separates date and time with a space, ISO uses a T
export function pointInTime(stored: string): string | null {
  return stored === '' ? null : stored.replace(' ', 'T')
}

export type FieldWriters<Changes, Stored> = {
  [Key in keyof Changes]-?: Key extends keyof Stored
    ? (value: Exclude<Changes[Key], undefined>) => Exclude<Stored[Key], undefined>
    : never
}

export function recordWriter<Changes extends object, Stored>(
  writers: FieldWriters<Changes, Stored>,
): (changes: Changes) => Stored {
  const byKey = new Map(Object.entries(writers) as [string, (value: unknown) => unknown][])
  return (changes) => {
    const record: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(changes)) {
      const write = byKey.get(key)
      if (write !== undefined && value !== undefined) record[key] = write(value)
    }
    return record as Stored
  }
}

export function same<T>(value: T): T {
  return value
}

// PocketBase clears fields with '', not null
export function orEmpty<T extends string>(value: T | null): T | '' {
  return value ?? ''
}

export function orZero(value: number | null): number {
  return value ?? 0
}
