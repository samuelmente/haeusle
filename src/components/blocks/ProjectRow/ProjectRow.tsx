import type { Cents } from '@/lib/money'
import type { ComponentProps } from 'react'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { StatusMark } from '@/components/ui/StatusMark/StatusMark'
import { type ProjectStatus, statusLabels, statusTone } from '@/lib/projects/status'

type ProjectRowProps = {
  title: string
  icon: DuotoneIconName
  status: ProjectStatus
  place: string
  period: string
  progress: { done: number; total: number } | null
  cost: Cents | null
  to: string
  state?: ComponentProps<typeof ListRow>['state']
}

export function ProjectRow({
  title,
  icon,
  status,
  place,
  period,
  progress,
  cost,
  to,
  state,
}: ProjectRowProps) {
  const tone = statusTone(status)

  return (
    <ListRow
      as="li"
      start={<IconTile icon={icon} tone={tone} />}
      title={title}
      to={to}
      state={state}
      details={[<span key="place">{place}</span>, <span key="period">{period}</span>]}
      extra={
        progress === null ? null : (
          <>
            {progress.done} von {progress.total} Todos erledigt
          </>
        )
      }
      amount={cost === null ? null : <MoneyAmount cents={cost} precision="euro" />}
      end={status === 'done' ? null : <StatusMark tone={tone}>{statusLabels[status]}</StatusMark>}
      density={status === 'done' ? 'compact' : 'regular'}
    />
  )
}
