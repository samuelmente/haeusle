import { queryOptions, useSuspenseQueries, useSuspenseQuery } from '@tanstack/react-query'
import { toCalendarDay, type CalendarDay } from '@/lib/calendarDay'
import { sameName, sortByName } from '@/lib/names'
import type { TodoPriority } from '@/lib/todos/order'
import { recentSince } from '@/lib/recent'
import { categoryCounts, currentCategory, type CategorizedTodo } from '@/lib/todos/categories'
import { useAuth } from './auth'
import { collections } from './collections'
import { listWindow, useListedEntry } from './listWindow'
import { newRecordId } from './recordId'
import { saveChanges } from './saveChange'

export type Todo = {
  id: string
  title: string
  priority: TodoPriority
  noisy: boolean
  due_date: CalendarDay | null
  completed_at: string | null
  completed_by: string | null
  assignee: string | null
  room: string | null
  category: string | null
  claimed_by: string | null
  claimed_on: CalendarDay | null
  recurring_task: string | null
  project: string | null
}

export type Category = {
  id: string
  name: string
  merged_into: string | null
}

// Same as the migrations
export const todoLimits = { title: 200, category: 50 } as const

export type TodoChanges = Partial<
  Pick<
    Todo,
    'title' | 'priority' | 'noisy' | 'assignee' | 'due_date' | 'room' | 'category' | 'project'
  >
>

export function newTodo(fields: Pick<Todo, 'title'> & Partial<Omit<Todo, 'id'>>): Todo {
  return {
    id: newRecordId(),
    priority: 'medium',
    noisy: false,
    due_date: null,
    completed_at: null,
    completed_by: null,
    assignee: null,
    room: null,
    category: null,
    claimed_by: null,
    claimed_on: null,
    recurring_task: null,
    project: null,
    ...fields,
  }
}

const todoWindow = listWindow({
  collection: collections.todos,
  open: 'completed_at = ""',
  done: 'completed_at != ""',
  doneAt: 'completed_at',
  recentSince,
  inProjects: true,
})

const todosQuery = todoWindow.query

export const projectTodosQuery = todoWindow.projectQuery

export function useTodo(id: string): Todo | null | undefined {
  return useListedEntry(useSuspenseQuery(todosQuery).data, id, todoWindow.olderQuery)
}

const categoriesQuery = queryOptions({
  queryKey: collections.todo_categories.queryKey,
  queryFn: collections.todo_categories.list,
  select: sortByName,
})

// All todos with a category, also those done long before the loaded window
const categorizedQuery = queryOptions({
  queryKey: ['categorized-todos'],
  queryFn: async (): Promise<CategorizedTodo[]> => {
    const records = await collections.todos.records.getFullList({
      filter: 'category != ""',
      fields: 'id,category',
    })
    return records.map(({ id, category }) => ({ id, category }))
  },
  refetchOnMount: 'always',
})

const categoryCreate = (name: string) =>
  collections.todo_categories.create({
    id: newRecordId(),
    name,
    merged_into: null,
  } satisfies Category)

function createCategory(name: string) {
  const change = categoryCreate(name)
  saveChanges([change])
  return change.id
}

// The setup suggests categories only to a house without any
export function useCategorySuggestions(names: readonly string[]) {
  const { data: categories } = useSuspenseQuery(categoriesQuery)
  return () => {
    if (categories.length === 0) saveChanges(names.map(categoryCreate))
  }
}

const visibleCategories = (categories: readonly Category[]) =>
  categories.filter((category) => category.merged_into === null)

export function useCategories() {
  const [{ data: todos }, { data: categories }, { data: fetched }] = useSuspenseQueries({
    queries: [todosQuery, categoriesQuery, categorizedQuery],
  })

  return {
    categories: visibleCategories(categories),
    counts: categoryCounts(categories, todos, fetched),
    addCategory: createCategory,
    renameCategory: (id: string, name: string) =>
      saveChanges([collections.todo_categories.update(id, { name })]),
    mergeCategory: (from: string, into: string) =>
      saveChanges([collections.todo_categories.update(from, { merged_into: into })]),
    deleteCategory: (id: string) => saveChanges([collections.todo_categories.remove(id)]),
  }
}

export function useTodos() {
  const [{ data: todos }, { data: allCategories }] = useSuspenseQueries({
    queries: [todosQuery, categoriesQuery],
  })
  const categories = visibleCategories(allCategories)
  const { userId: me } = useAuth()

  const changeTodo = (id: string, changes: Partial<Omit<Todo, 'id'>>) =>
    saveChanges([collections.todos.update(id, changes)])

  const addTodo = (title: string, relation: Partial<Pick<Todo, 'project' | 'room'>> = {}) => {
    const todo = newTodo({ title, assignee: me, ...relation })
    saveChanges([collections.todos.create(todo)])
    return todo.id
  }

  const addCategory = (name: string) => {
    const existing = categories.find((category) => sameName(category.name, name))
    return existing ? existing.id : createCategory(name)
  }

  const setCompleted = (id: string, completed: boolean) =>
    changeTodo(
      id,
      completed
        ? { completed_at: new Date().toISOString(), completed_by: me }
        : { completed_at: null, completed_by: null },
    )

  const setClaimed = (id: string, claimed: boolean) =>
    changeTodo(
      id,
      claimed
        ? { claimed_by: me, claimed_on: toCalendarDay(new Date()) }
        : { claimed_by: null, claimed_on: null },
    )

  const deleteTodo = (id: string) => saveChanges([collections.todos.remove(id)])

  return {
    todos,
    categories,
    categoryOf: (todo: Todo) => currentCategory(allCategories, todo.category),
    addTodo,
    addCategory,
    setCompleted,
    setClaimed,
    updateTodo: (id: string, changes: TodoChanges) => changeTodo(id, changes),
    deleteTodo,
    loadOlder: todoWindow.loadOlder,
  }
}
