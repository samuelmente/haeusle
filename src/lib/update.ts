import { compareVersions, isVersion } from './version.ts'

export const RELEASE_REPO = 'samuelmente/haeusle'

export const UPDATE_NOTICE = 'Update verfügbar'

export type LatestRelease = {
  version: string
  checkedAt: string
  notes: string
}

export function availableUpdate(
  latest: LatestRelease | null,
  current: string,
): LatestRelease | null {
  if (latest === null || !isVersion(latest.version)) return null
  return compareVersions(latest.version, current) > 0 ? latest : null
}

export type UpdateCommand = { label: string; value: string }

// Each step renames its file only on success, and every check first withdraws the last one, so a step copied after an error finds nothing to check or activate. Explicit -f keeps COMPOSE_FILE and other override names out
export function updateCommands(version: string): [UpdateCommand, UpdateCommand, UpdateCommand] {
  const url = `https://raw.githubusercontent.com/${RELEASE_REPO}/v${version}/compose.yaml`
  return [
    {
      label: 'Neue compose.yaml holen',
      value: `rm -f compose.next.yaml compose.checked.yaml && curl -fsSLo compose.download.yaml ${url} && mv compose.download.yaml compose.next.yaml`,
    },
    {
      label: 'Prüfen und Images laden',
      // set -- instead of a variable, zsh does not split unquoted variables
      value:
        'rm -f compose.checked.yaml && set -- -f compose.next.yaml && { [ ! -e compose.override.yaml ] || set -- "$@" -f compose.override.yaml; } && docker compose "$@" config --quiet && docker compose "$@" pull && mv compose.next.yaml compose.checked.yaml',
    },
    {
      label: 'Aktivieren und neu starten',
      // compose.checked.yaml stays until the start succeeds, so the step can be repeated without replacing the last working file. Copies go through a .tmp and mv, a broken copy never replaces a file
      value:
        'test -f compose.checked.yaml && { cmp -s compose.checked.yaml compose.yaml || { cp compose.yaml compose.previous.tmp && mv compose.previous.tmp compose.previous.yaml; }; } && cp compose.checked.yaml compose.active.tmp && mv compose.active.tmp compose.yaml && set -- -f compose.yaml && { [ ! -e compose.override.yaml ] || set -- "$@" -f compose.override.yaml; } && docker compose "$@" up -d && rm compose.checked.yaml',
    },
  ]
}
