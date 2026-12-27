import { counted } from '@/lib/counted'

export type CategorizedTodo = { id: string; category: string | null }

type MergedCategory = { id: string; merged_into: string | null }

// Null as well once the category at the end is deleted
export function currentCategory(
  categories: readonly MergedCategory[],
  id: string | null,
): string | null {
  const category = categories.find((candidate) => candidate.id === id)
  if (category === undefined) return null
  if (category.merged_into === null) return category.id
  // Without the one just followed: two devices can merge two categories into each other
  const others = categories.filter((other) => other !== category)
  return currentCategory(others, category.merged_into)
}

// The loaded todos carry changes still waiting, the fetched ones reach past the loaded window
function knownTodos(
  loaded: readonly CategorizedTodo[],
  fetched: readonly CategorizedTodo[],
): CategorizedTodo[] {
  const loadedIds = new Set(loaded.map((todo) => todo.id))
  return [...loaded, ...fetched.filter((todo) => !loadedIds.has(todo.id))]
}

export function categoryCounts(
  categories: readonly MergedCategory[],
  loaded: readonly CategorizedTodo[],
  fetched: readonly CategorizedTodo[],
): Map<string, number> {
  const counts = new Map<string, number>()
  for (const todo of knownTodos(loaded, fetched)) {
    const category = currentCategory(categories, todo.category)
    if (category !== null) counts.set(category, (counts.get(category) ?? 0) + 1)
  }
  return counts
}

export function categoryUsesText(count: number): string | null {
  const todos = counted(count, 'Todo', 'Todos')
  if (todos === null) return null
  return `${todos} ${count === 1 ? 'steht' : 'stehen'} danach ohne Kategorie.`
}

export function categoryMergeText(count: number, from: string): string {
  const todos = counted(count, 'Todo', 'Todos')
  const moved = todos === null ? '' : `${todos} ${count === 1 ? 'kommt' : 'kommen'} dazu, `
  return `${moved}„${from}“ wird gelöscht.`
}
