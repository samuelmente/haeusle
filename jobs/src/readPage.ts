import { parse } from 'node-html-parser'
import type { ShopPage } from '../../src/lib/shopping/linkInfo.ts'

export function readPage(html: string): ShopPage {
  const root = parse(html)
  const structured = root
    .querySelectorAll('script[type="application/ld+json"]')
    .flatMap((script): unknown[] => {
      try {
        return [JSON.parse(script.rawText)]
      } catch {
        return []
      }
    })
  const meta: Record<string, string> = {}
  for (const tag of root.querySelectorAll('meta')) {
    const key = tag.getAttribute('property') ?? tag.getAttribute('name')
    const content = tag.getAttribute('content')
    if (key !== undefined && content !== undefined && !(key in meta)) meta[key] = content
  }
  const shown = (selector: string) => root.querySelector(selector)?.textContent.trim() || null
  return {
    structured,
    meta,
    shown: { title: shown('#productTitle'), price: shown('.a-offscreen') },
  }
}
