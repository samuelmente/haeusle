import type { ModuleKey } from '../modules.ts'

// Types missing here come with every instance, like todos and backup
const moduleOfType: Partial<Record<string, ModuleKey>> = {
  bins: 'bins',
  recurring_tasks: 'recurring',
  deadlines: 'costs',
  deliveries: 'shopping',
}

export function isTypeOn(type: string, enabled: readonly ModuleKey[]): boolean {
  const key = moduleOfType[type]
  return key === undefined || enabled.includes(key)
}

// The switch names its type, the morning note names what each brings
export const notifyLabels = {
  todos: 'Fällige Todos',
  bins: 'Tonnen',
  recurring_tasks: 'Wiederkehrendes',
  deadlines: 'Fristen',
  deliveries: 'Lieferungen',
  backup: 'Probleme mit der Sicherung',
}

const morningLabels = {
  todos: notifyLabels.todos,
  recurring_tasks: notifyLabels.recurring_tasks,
  deadlines: notifyLabels.deadlines,
  deliveries: notifyLabels.deliveries,
  bins: 'der auslaufende Müllkalender',
}

const list = new Intl.ListFormat('de', { type: 'conjunction' })

export function morningParts(enabled: readonly ModuleKey[]): string {
  return list.format(
    Object.entries(morningLabels).flatMap(([type, label]) =>
      isTypeOn(type, enabled) ? label : [],
    ),
  )
}
