import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import type { BackupStatusRecord, TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { toCalendarDay, toStoredDate } from '../../src/lib/calendarDay.ts'
import { errorText } from '../../src/lib/errorText.ts'
import {
  BACKUP_MAX_AGE_HOURS,
  missingBackup,
  newestBackup,
  type Backup,
} from '../../src/lib/backup.ts'
import { noteThenSend } from './push.ts'
import { everyQuarterHour } from './quarterHour.ts'
import { checkZip, type ZipCheck } from './zipCheck.ts'

function warn(error: unknown) {
  console.warn(`backup: ${errorText(error)}`)
}

const isGone = (error: unknown) =>
  error instanceof Error && 'code' in error && error.code === 'ENOENT'

async function readBackups(dir: string): Promise<Backup[]> {
  const names = (await readdir(dir)).filter((name) => name.endsWith('.zip'))
  const found = await Promise.all(
    names.map(async (name) => {
      try {
        return { name, modified: (await stat(path.join(dir, name))).mtime }
      } catch (error) {
        // PocketBase deletes the oldest zip while a scan runs
        if (isGone(error)) return null
        throw error
      }
    }),
  )
  return found.filter((backup) => backup !== null)
}

// The create rule allows only this id, so there is never a second status
const STATUS_ID = 'backupstatus000'

// An empty string clears a field in PocketBase
type StatusChange = { [K in keyof Omit<BackupStatusRecord, 'id'>]?: BackupStatusRecord[K] | '' }

// The backup API is for the superuser only, the settings read the newest backup from here
async function noteStatus(
  pb: TypedPocketBase,
  stored: BackupStatusRecord | undefined,
  change: StatusChange,
) {
  const records = pb.collection('backup_status')
  await (stored === undefined
    ? records.create({ id: STATUS_ID, ...change })
    : records.update(stored.id, change))
}

const unchecked = { zip_check: '', zip_checked_at: '' } as const

async function checkNewest(pb: TypedPocketBase, file: string) {
  let result: ZipCheck
  try {
    result = await checkZip(file)
  } catch (error) {
    // An unzip that does not start did not pass either
    warn(error)
    result = 'failed'
  }
  await pb.collection('backup_status').update(STATUS_ID, {
    zip_check: result,
    zip_checked_at: new Date().toISOString(),
  })
}

async function warnPeople(pb: TypedPocketBase, backups: readonly Backup[]) {
  const now = new Date()
  const key = missingBackup(backups, now)
  if (key === null) return
  const [people, sent, devices] = await Promise.all([
    pb.collection('users').getFullList({ fields: 'id,notify_types' }),
    pb.collection('sent_notifications').getFullList({ filter: 'kind = "backup"' }),
    pb.collection('push_subscriptions').getFullList(),
  ])
  const devicesOf = (id: string) => devices.filter((device) => device.user === id)
  // Without a device the notice waits, like the morning
  const due = people.filter(
    (person) =>
      person.notify_types.includes('backup') &&
      devicesOf(person.id).length > 0 &&
      !sent.some((record) => record.user === person.id && record.key === key),
  )
  if (due.length === 0) return
  const day = toStoredDate(toCalendarDay(now))
  const message = { body: `Kein Backup seit über ${BACKUP_MAX_AGE_HOURS} Stunden`, url: '/' }
  await noteThenSend(
    pb,
    due.map((person) => ({ user: person.id, kind: 'backup', key, day })),
    due.map((person) => ({ devices: devicesOf(person.id), message })),
  )
}

async function checkBackup(pb: TypedPocketBase, dir: string) {
  const now = new Date().toISOString()
  const [stored] = await pb.collection('backup_status').getFullList()
  let backups: Backup[]
  try {
    backups = await readBackups(dir)
  } catch (error) {
    // Logged first, a failing note would hide it. The last zip stays as seen before
    warn(error)
    await noteStatus(pb, stored, { scan_failed_at: now })
    return
  }
  const newest = newestBackup(backups)
  // PocketBase writes each backup anew, so name and time tell a checked zip
  const same =
    newest !== null &&
    stored?.name === newest.name &&
    Date.parse(stored.modified) === newest.modified.getTime()
  await Promise.all([
    noteStatus(pb, stored, {
      name: newest?.name ?? '',
      modified: newest?.modified.toISOString() ?? '',
      scanned_at: now,
      scan_failed_at: '',
      ...(same ? {} : unchecked),
    }),
    warnPeople(pb, backups),
  ])
  // A failed check runs again, the zip may have been written to only in part
  if (newest === null || (same && stored.zip_check === 'ok')) return
  await checkNewest(pb, path.join(dir, newest.name))
}

export function watchBackup(pb: TypedPocketBase, dir: string) {
  everyQuarterHour(() => checkBackup(pb, dir), warn)
}
