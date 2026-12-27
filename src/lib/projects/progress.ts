import { countOpen } from '@/lib/todos/order'

type ProjectTodo = { project: string | null; completed_at: string | null }

export function todoProgress(
  project: { id: string },
  todos: readonly ProjectTodo[],
): { done: number; total: number } {
  const own = todos.filter((todo) => todo.project === project.id)
  return { done: own.length - countOpen(own), total: own.length }
}

export function isLastCompleted(
  todos: readonly { id: string; completed_at: string | null }[],
  id: string,
): boolean {
  const completed = todos.find((todo) => todo.id === id)?.completed_at ?? null
  return completed !== null && todos.every((todo) => (todo.completed_at ?? '') <= completed)
}
