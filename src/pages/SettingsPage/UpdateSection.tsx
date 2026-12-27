import { UpdateCard } from '@/components/blocks/UpdateCard/UpdateCard'
import { useUpdate } from '@/data/settings'
import { useMinute } from '@/hooks/useMinute'
import { updatePath } from '@/lib/changelog'
import { momentLabel } from '@/lib/momentLabel'

export function UpdateSection() {
  const update = useUpdate()
  const minute = useMinute()
  if (update === null) return null
  return (
    <UpdateCard
      version={update.version}
      running={__APP_VERSION__}
      checked={momentLabel(update.checkedAt, new Date(minute))}
      path={updatePath(update.notes, __APP_VERSION__, update.version)}
    />
  )
}
