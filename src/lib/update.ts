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

// && because an interrupted download can leave a valid part of compose.yaml without the data volume, and Häusle would start empty
export function updateCommands(version: string): string {
  return [
    `curl -fsSLO https://raw.githubusercontent.com/${RELEASE_REPO}/v${version}/compose.yaml &&`,
    'docker compose pull &&',
    'docker compose up -d',
  ].join('\n')
}
