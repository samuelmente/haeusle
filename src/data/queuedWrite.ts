export const writeCollections = [
  'todos',
  'todo_categories',
  'shopping_items',
  'bins',
  'bin_pickups',
  'recurring_tasks',
  'projects',
  'recurring_costs',
  'users',
  'rooms',
  'floors',
  'thanks',
  'settings',
] as const

export type WriteCollection = (typeof writeCollections)[number]

export type QueuedWrite = { collection: WriteCollection; id: string } & (
  | { action: 'create' | 'update'; entry: object; body: Record<string, unknown> }
  | { action: 'delete' }
)
