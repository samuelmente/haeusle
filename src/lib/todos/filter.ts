export const todoFilters = ['mine', 'all'] as const

// Besides mine and all, a filter is the id of one person
export type TodoFilter = (typeof todoFilters)[number] | (string & {})

export function filterTodos<T extends { assignee: string | null }>(
  todos: readonly T[],
  filter: TodoFilter,
  me: string,
): T[] {
  if (filter === 'all') return [...todos]
  const person = filter === 'mine' ? me : filter
  return todos.filter((todo) => todo.assignee === null || todo.assignee === person)
}

export const todoProjectFilters = ['all', 'none'] as const

export type TodoProjectFilter = (typeof todoProjectFilters)[number]

export function filterTodosByProject<T extends { project: string | null }>(
  todos: readonly T[],
  filter: TodoProjectFilter,
): T[] {
  return filter === 'all' ? [...todos] : todos.filter((todo) => todo.project === null)
}
