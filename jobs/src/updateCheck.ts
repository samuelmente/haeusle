import type { TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { RELEASE_REPO } from '../../src/lib/update.ts'
import { runEveryNight } from './catchUp.ts'
import { latestRelease } from './latestRelease.ts'

const TIMEOUT_MS = 10_000
const LATEST_URL = `https://api.github.com/repos/${RELEASE_REPO}/releases/latest`
// Limit of latest_version_notes in the migration
const NOTES_MAX = 125_000

function warn(error: unknown) {
  console.warn(`update check: ${errorText(error)}`)
}

// The whole history at the tag lets the app gather the steps of every skipped version. Without it the app warns instead of guessing
async function changelogAt(version: string): Promise<string> {
  const response = await fetch(
    `https://raw.githubusercontent.com/${RELEASE_REPO}/v${version}/CHANGELOG.md`,
    { signal: AbortSignal.timeout(TIMEOUT_MS) },
  )
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for the changelog`)
  const text = await response.text()
  if (text.length > NOTES_MAX) throw new Error('The changelog is too long for settings')
  return text
}

async function checkForUpdate(pb: TypedPocketBase) {
  const response = await fetch(LATEST_URL, {
    headers: { Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  // Until haeusle has its first release, GitHub answers 404
  if (response.status === 404) return
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
  const release = latestRelease(await response.json())
  if (release === null) throw new Error('GitHub sent no release')
  const notes = await changelogAt(release.version).catch((error: unknown) => {
    warn(error)
    return ''
  })
  const settings = await pb.collection('settings').getFirstListItem('')
  await pb.collection('settings').update(settings.id, {
    latest_version: release.version,
    latest_version_notes: notes,
    latest_version_checked_at: new Date().toISOString(),
  })
}

export function watchUpdates(pb: TypedPocketBase, updateCheck: string | undefined) {
  if (updateCheck === 'off') return
  const run = () => checkForUpdate(pb)
  runEveryNight(run, warn)
  void run().catch(warn)
}
