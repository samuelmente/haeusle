import { useState } from 'react'
import { readStored, writeStored } from '@/data/storage'
import { todoFilters, todoProjectFilters, type TodoFilter } from '@/lib/todos/filter'

const TODO_FILTER_STORAGE_KEY = 'haeusle:todo-filter'
const TODO_PROJECT_FILTER_STORAGE_KEY = 'haeusle:todo-project-filter'

function useStoredFilter<T extends string>(key: string, filters: readonly T[], fallback: T) {
  const [saved, setSaved] = useState(() => readStored(key))
  // Checked on every render: a person can be deleted while the page is open
  const filter = filters.find((option) => option === saved) ?? fallback

  const changeFilter = (next: T) => {
    writeStored(key, next)
    setSaved(next)
  }

  return [filter, changeFilter] as const
}

export function useTodoFilter(others: readonly string[]) {
  const [filter, changeFilter] = useStoredFilter<TodoFilter>(
    TODO_FILTER_STORAGE_KEY,
    [...todoFilters, ...others],
    'all',
  )
  const [projectFilter, changeProjectFilter] = useStoredFilter(
    TODO_PROJECT_FILTER_STORAGE_KEY,
    todoProjectFilters,
    'all',
  )

  return { filter, changeFilter, projectFilter, changeProjectFilter }
}
