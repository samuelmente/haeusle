import { Toast } from '@/components/ui/Toast/Toast'
import { dismissSaveFailures, useSaveFailures } from '@/data/saveChange'
import { quotedNames } from '@/lib/names'

export function SaveFailures() {
  const failures = useSaveFailures()
  if (failures === null) return null

  return (
    // The count as key shows and announces every further failure again, also one of the same entry
    <Toast
      key={failures.count}
      title={
        failures.count === 1
          ? 'Nicht gespeichert'
          : `${failures.count} Änderungen nicht gespeichert`
      }
      detail={quotedNames(failures.names)}
      onClose={dismissSaveFailures}
    />
  )
}
