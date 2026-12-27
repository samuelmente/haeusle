import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import type { BackupReport } from '@/lib/backup'
import { orNull, pointInTime } from '@/lib/recordFields'
import { pb } from './pocketbase'
import type { BackupStatusResponse } from './pocketbase-types'
import { queryClient } from './queryClient'
import { refetchOvertaken } from './saveChange'

// The persisted cache keeps strings, so the dates come in select
const storedFrom = (record: BackupStatusResponse) => ({
  name: record.name,
  modified: record.modified,
  scannedAt: record.scanned_at,
  scanFailedAt: record.scan_failed_at,
  zipCheck: record.zip_check,
  zipCheckedAt: record.zip_checked_at,
})

export const backupQuery = queryOptions({
  queryKey: ['backup_status'],
  queryFn: async () => {
    const [record] = await pb.collection('backup_status').getFullList()
    return record === undefined ? null : storedFrom(record)
  },
  // A new backup comes every night, a cached one would warn too early
  staleTime: 0,
})

// jobs writes every quarter hour, without the events an open page would call the report old
export const backupFeed = {
  subscribe: () =>
    pb.collection('backup_status').subscribe('*', ({ action, record }) => {
      const { queryKey } = backupQuery
      queryClient.setQueryData(queryKey, action === 'delete' ? null : storedFrom(record))
      void refetchOvertaken(queryKey)
    }),
  unsubscribe: () => pb.collection('backup_status').unsubscribe('*'),
}

const toDate = (stored: string) => {
  const moment = pointInTime(stored)
  return moment === null ? null : new Date(moment)
}

export function useBackupReport(): BackupReport | null {
  return useSuspenseQuery({
    ...backupQuery,
    select: (stored) => {
      if (stored === null) return null
      const modified = toDate(stored.modified)
      const checkedAt = toDate(stored.zipCheckedAt)
      const outcome = orNull(stored.zipCheck)
      return {
        backup: stored.name === '' || modified === null ? null : { name: stored.name, modified },
        scannedAt: toDate(stored.scannedAt),
        scanFailedAt: toDate(stored.scanFailedAt),
        zipCheck: outcome === null || checkedAt === null ? null : { outcome, checkedAt },
      }
    },
  }).data
}
