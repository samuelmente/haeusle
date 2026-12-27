import { addMinutes, format } from 'date-fns'
import type { BackupReport, ZipCheck } from './backup.ts'
import { momentLabel } from './momentLabel.ts'

// jobs reports every quarter hour, so two reports are missing
export const JOBS_SILENT_MINUTES = 30

export type JobsSeen = { version: string; seenAt: Date }

type Diagnosis = { version: string; report: BackupReport | null; jobs: JobsSeen | null }

const stamp = (moment: Date) => format(moment, 'dd.MM.yyyy, HH:mm')

const zipLine = (check: ZipCheck | null) =>
  check === null
    ? 'ZIP-Prüfung: noch keine'
    : `ZIP-Prüfung: ${check.outcome === 'ok' ? 'bestanden' : 'fehlgeschlagen'}, ${stamp(check.checkedAt)}`

export function diagnosisText({ version, report, jobs }: Diagnosis): string {
  const backup = report?.backup ?? null
  const scannedAt = report?.scannedAt ?? null
  const failedAt = report?.scanFailedAt ?? null
  return [
    `Häusle ${version}`,
    `Lokale Sicherungsdatei: ${backup === null ? 'keine gemeldet' : stamp(backup.modified)}`,
    `Sicherungsordner zuletzt gelesen: ${scannedAt === null ? 'nie' : stamp(scannedAt)}`,
    ...(failedAt === null ? [] : [`Lesefehler: ${stamp(failedAt)}`]),
    zipLine(report?.zipCheck ?? null),
    'Wiederherstellung und externe Kopie nicht geprüft',
    jobs === null
      ? 'jobs hat sich noch nie gemeldet'
      : `jobs ${jobs.version}, zuletzt aktiv ${stamp(jobs.seenAt)}`,
  ].join('\n')
}

type JobsCheck = { jobs: JobsSeen | null; now: Date; appVersion: string; reachable: boolean }

export function jobsStatus({ jobs, now, appVersion, reachable }: JobsCheck): string {
  if (jobs === null) return 'Hintergrunddienst hat sich noch nie gemeldet'
  const seen = `zuletzt aktiv ${momentLabel(jobs.seenAt, now)}`
  // Without the server the cached time is old, not jobs
  if (reachable && addMinutes(jobs.seenAt, JOBS_SILENT_MINUTES) < now) {
    return `Hintergrunddienst meldet sich nicht, ${seen}`
  }
  if (jobs.version !== appVersion) {
    return `Hintergrunddienst meldete zuletzt ${jobs.version}, die App hat ${appVersion}`
  }
  return `Hintergrunddienst ${seen}`
}
