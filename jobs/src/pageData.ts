import { isEntry } from '../../src/lib/entry.ts'
import type { ShopPage } from '../../src/lib/shopping/linkInfo.ts'

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

// External input, every part gets checked
export function readPageData(value: unknown): ShopPage | null {
  if (!isEntry(value)) return null
  const structured = Array.isArray(value.structured)
    ? value.structured.flatMap((block): unknown[] => {
        if (typeof block !== 'string') return []
        try {
          return [JSON.parse(block)]
        } catch {
          return []
        }
      })
    : []
  const meta: Record<string, string> = {}
  if (isEntry(value.meta)) {
    for (const [key, content] of Object.entries(value.meta)) {
      if (typeof content === 'string') meta[key] = content
    }
  }
  const shown = isEntry(value.shown)
    ? { title: textOrNull(value.shown.title), price: textOrNull(value.shown.price) }
    : undefined
  return { structured, meta, shown }
}
