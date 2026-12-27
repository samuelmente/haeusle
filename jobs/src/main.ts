import PocketBase from 'pocketbase'
import packageJson from '../../package.json' with { type: 'json' }
import type { TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { errorText } from '../../src/lib/errorText.ts'
import { reportAlive } from './alive.ts'
import { watchBackup } from './backup.ts'
import { watchBins } from './bins.ts'
import { env } from './env.ts'
import { startHeartbeat } from './heartbeat.ts'
import { watchLinks } from './links.ts'
import { watchMorning } from './morning.ts'
import { watchNewAmounts } from './newAmounts.ts'
import { watchPush } from './push.ts'
import { watchRecurring } from './recurring.ts'
import { watchRenewals } from './renewals.ts'
import { watchUpdates } from './updateCheck.ts'

const SIGN_IN_RETRY_MS = 5_000
// Must stay shorter than the collection's session duration
const SIGN_IN_AGAIN_MS = 12 * 60 * 60 * 1000

const email = env('JOBS_EMAIL')
const password = env('JOBS_PASSWORD')
const pb = new PocketBase(env('PB_URL')) as TypedPocketBase
// The SDK cancels a pending request when an identical one follows
pb.autoCancellation(false)

async function signIn() {
  for (;;) {
    try {
      await pb.collection('services').authWithPassword(email, password)
      return
    } catch (error) {
      console.warn(`jobs: signing in failed, trying again: ${errorText(error)}`)
      await new Promise((resolve) => setTimeout(resolve, SIGN_IN_RETRY_MS))
    }
  }
}

// Schedule the next run only after this one ends, or an outage starts a second loop
async function keepSignedIn() {
  await signIn()
  setTimeout(() => void keepSignedIn(), SIGN_IN_AGAIN_MS)
}

// Before signing in: as PID 1, Node ignores SIGTERM unless a listener exists
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void pb.realtime.unsubscribe().finally(() => process.exit(0))
  })
}

await keepSignedIn()
await watchLinks(pb)
await watchRecurring(pb)
await watchRenewals(pb)
await watchNewAmounts(pb)
await watchPush(pb)
watchMorning(pb)
watchBins(pb)
reportAlive(pb, packageJson.version)
watchUpdates(pb, process.env['UPDATE_CHECK'])
const backupDir = process.env['BACKUP_DIR']
if (backupDir) watchBackup(pb, backupDir)
const pushUrl = process.env['UPTIME_PUSH_URL']
if (pushUrl) startHeartbeat(pushUrl, pb.realtime)
console.log(`jobs: running ${packageJson.version}`)
