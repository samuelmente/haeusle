// Types only and with the extension, because the rules tests run this file in Node
import type { Collections, CollectionResponses, TypedPocketBase } from './pocketbase-types.ts'

const exportedCollections = [
  'bin_pickups',
  'bin_titles',
  'bins',
  'floors',
  'projects',
  'recurring_costs',
  'recurring_tasks',
  'rooms',
  'settings',
  'shopping_items',
  'thanks',
  'todo_categories',
  'todos',
  'users',
] as const satisfies Collections[]

type ExportedCollection = (typeof exportedCollections)[number]

export async function readHouse(client: TypedPocketBase, now: Date) {
  const lists = await Promise.all(
    exportedCollections.map(
      async (name) => [name, await client.collection(name).getFullList()] as const,
    ),
  )
  const collections = Object.fromEntries(lists) as {
    [C in ExportedCollection]: CollectionResponses[C][]
  }
  return {
    exported_at: now.toISOString(),
    collections: {
      ...collections,
      // Raw shop pages, waiting for jobs to read and empty them
      shopping_items: collections.shopping_items.map(
        ({ page_data: _data, page_html: _html, ...item }) => item,
      ),
    },
  }
}
