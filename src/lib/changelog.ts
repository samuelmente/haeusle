import { compareVersions } from './version.ts'

export type ChangeGroup = { title: string; items: string[] }

export type Changes = { versions: string[]; groups: ChangeGroup[] }

export const GROUPS = ['Neu', 'Geändert', 'Behoben'] as const

// loose holds lines of a group that are no point, so nothing a release asks for gets lost unseen
type Release = { version: string; groups: Map<string, string[]>; loose: Map<string, string[]> }

function groupsOf(lines: readonly string[]): Pick<Release, 'groups' | 'loose'> {
  const groups = new Map<string, string[]>()
  const loose = new Map<string, string[]>()
  let title = ''
  for (const line of lines) {
    if (line.startsWith('### ')) {
      title = line.slice(4).trim()
      if (!groups.has(title)) groups.set(title, [])
    } else if (line.startsWith('- ')) {
      groups.get(title)?.push(line.slice(2).trim())
    } else if (line.trim() !== '') {
      loose.set(title, [...(loose.get(title) ?? []), line.trim()])
    }
  }
  return { groups, loose }
}

export function sections(changelog: string) {
  return changelog
    .split(/^## /m)
    .slice(1)
    .map((part) => {
      const [heading = '', ...lines] = part.split('\n')
      const version = /^(\d+\.\d+\.\d+)(?:\s|$)/.exec(heading)?.[1]
      return { heading: heading.trim(), version, lines }
    })
}

export function releases(changelog: string): Release[] {
  return sections(changelog).flatMap(({ version, lines }) =>
    version === undefined ? [] : [{ version, ...groupsOf(lines) }],
  )
}

export function changesSince(changelog: string, seen: string | null, current: string): Changes {
  if (seen === null) return { versions: [], groups: [] }
  const unseen = releases(changelog)
    .filter(
      ({ version }) => compareVersions(version, seen) > 0 && compareVersions(version, current) <= 0,
    )
    .filter(({ groups }) => GROUPS.some((title) => (groups.get(title)?.length ?? 0) > 0))
    .toSorted((a, b) => compareVersions(a.version, b.version))
  return {
    versions: unseen.map(({ version }) => version),
    groups: GROUPS.map((title) => ({
      title,
      items: unseen.toReversed().flatMap((release) => release.groups.get(title) ?? []),
    })).filter((group) => group.items.length > 0),
  }
}

type ManualStep = { version: string; item: string }

export type UpdatePath = { known: true; steps: ManualStep[]; changes: string[] } | { known: false }

export const BEFORE = 'Vor dem Update'

export function updatePath(changelog: string, running: string, latest: string): UpdatePath {
  const history = releases(changelog)
  const count = (wanted: string) => history.filter(({ version }) => version === wanted).length
  // Under the release contract every release has exactly one section, so both ends mean nothing in between is missing
  if (count(running) !== 1 || count(latest) !== 1) return { known: false }
  const newer = history
    .filter(
      ({ version }) =>
        compareVersions(version, running) > 0 && compareVersions(version, latest) <= 0,
    )
    .toSorted((a, b) => compareVersions(a.version, b.version))
  if (newer.some(({ version }) => count(version) !== 1)) return { known: false }
  if (newer.some(({ loose }) => loose.has(BEFORE))) return { known: false }
  return {
    known: true,
    steps: newer.flatMap(({ version, groups }) =>
      (groups.get(BEFORE) ?? []).map((item) => ({ version, item })),
    ),
    changes: changesSince(changelog, running, latest).groups.flatMap(({ items }) => items),
  }
}
