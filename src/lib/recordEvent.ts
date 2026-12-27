// The app's own creates are already in the list, so they only get replaced
export function applyRecordEvent<T extends { id: string }>(
  list: readonly T[],
  action: string,
  item: T,
): T[] {
  if (action === 'delete') return list.filter((entry) => entry.id !== item.id)
  if (list.some((entry) => entry.id === item.id)) {
    return list.map((entry) => (entry.id === item.id ? item : entry))
  }
  return [...list, item]
}
