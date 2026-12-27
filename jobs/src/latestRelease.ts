import { isVersion } from '../../src/lib/version.ts'

export type Release = { version: string }

// The answer comes from GitHub, so every field is checked here
export function latestRelease(answer: unknown): Release | null {
  if (typeof answer !== 'object' || answer === null) return null
  const { tag_name } = answer as Record<string, unknown>
  if (typeof tag_name !== 'string') return null
  const version = tag_name.startsWith('v') ? tag_name.slice(1) : tag_name
  if (!isVersion(version)) return null
  return { version }
}
