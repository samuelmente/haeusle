import { addHours, addMinutes, compareDesc } from 'date-fns'
import { toCalendarDay } from './calendarDay.ts'
import { JOBS_SILENT_MINUTES } from './diagnosis.ts'
import { momentLabel } from './momentLabel.ts'

export const BACKUP_MAX_AGE_HOURS = 36

export type Backup = { name: string; modified: Date }

// Belongs to the reported backup, jobs clears it when the file changes
export type ZipCheck = { outcome: 'ok' | 'failed'; checkedAt: Date }

// jobs clears scanFailedAt with the next successful scan
export type BackupReport = {
  backup: Backup | null
  scannedAt: Date | null
  scanFailedAt: Date | null
  zipCheck: ZipCheck | null
}

export type BackupStatus = { title: string; detail: string | null; stale: boolean }

const isStale = (backup: Backup, now: Date) => addHours(backup.modified, BACKUP_MAX_AGE_HOURS) < now

export function newestBackup<T extends Backup>(backups: readonly T[]): T | null {
  return backups.toSorted((a, b) => compareDesc(a.modified, b.modified))[0] ?? null
}

// The key in sent_notifications: each old backup is reported once, an empty folder once a day
export function missingBackup(backups: readonly Backup[], now: Date): string | null {
  const newest = newestBackup(backups)
  if (newest === null) return `none:${toCalendarDay(now)}`
  if (!isStale(newest, now)) return null
  return newest.name
}

const backupTitle = (backup: Backup, now: Date) => `Backup ${momentLabel(backup.modified, now)}`

const zipLabel = (check: ZipCheck | null) =>
  check === null
    ? 'ZIP noch nicht geprüft'
    : check.outcome === 'ok'
      ? 'ZIP geprüft'
      : 'ZIP-Prüfung fehlgeschlagen'

// An earlier state names only a check that ran, not a missing one
const earlierState = (backup: Backup, check: ZipCheck | null, now: Date) =>
  check === null ? backupTitle(backup, now) : `${backupTitle(backup, now)}, ${zipLabel(check)}`

export function backupStatus(
  report: BackupReport | null,
  now: Date,
  reachable: boolean,
): BackupStatus {
  const backup = report?.backup ?? null
  const check = report?.zipCheck ?? null
  const seen = backup === null ? null : `Zuletzt gesehen: ${earlierState(backup, check, now)}`
  const reported = report?.scanFailedAt ?? report?.scannedAt ?? null
  const silent = reported === null || addMinutes(reported, JOBS_SILENT_MINUTES) < now
  // Without the server the cached report is old, not jobs
  if (!reachable && silent) {
    const emptyScan = report !== null && report.scannedAt !== null && report.scanFailedAt === null
    const known =
      backup !== null ? earlierState(backup, check, now) : emptyScan ? 'kein Backup' : null
    return {
      title: 'Stand der Sicherung unbekannt',
      detail: `Server nicht erreichbar${known === null ? '' : `, zuletzt gesehen: ${known}`}`,
      stale: true,
    }
  }
  if (report === null || silent) {
    return { title: 'Keine aktuelle Meldung zur Sicherung', detail: seen, stale: true }
  }
  if (report.scanFailedAt !== null) {
    return { title: 'Sicherungsordner nicht lesbar', detail: seen, stale: true }
  }
  if (backup === null) return { title: 'Noch kein Backup', detail: null, stale: true }
  const stale = isStale(backup, now)
  const tooOld = `über ${BACKUP_MAX_AGE_HOURS} Stunden keine neue`
  if (check?.outcome === 'failed') {
    const title = backupTitle(backup, now)
    const detail = stale ? `${title}, seit ${tooOld}` : title
    return { title: 'ZIP-Prüfung fehlgeschlagen', detail, stale: true }
  }
  return {
    title: backupTitle(backup, now),
    detail: stale ? `Seit ${tooOld}` : zipLabel(check),
    stale,
  }
}

export type DataStatus = { title: string; detail: string; warn: boolean }

export function dataStatus(report: BackupReport | null, now: Date, reachable: boolean): DataStatus {
  const status = backupStatus(report, now, reachable)
  const detail = status.stale ? status.detail : null
  return { title: status.title, detail: detail ?? 'Diagnose und Export', warn: status.stale }
}
