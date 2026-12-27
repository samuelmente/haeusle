import type { ReactNode } from 'react'
import { BinScene } from '@/components/blocks/BinScene/BinScene'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import type { DrawnBin } from '@/lib/bins/drawn'

type BinRowProps = {
  name: string
  bin: DrawnBin
  details: readonly ReactNode[]
  to: string | null
  action?: ReactNode
}

export function BinRow({ name, bin, details, to, action }: BinRowProps) {
  return (
    <ListRow
      as="li"
      start={<BinScene bins={[bin]} place="wall" />}
      title={name}
      to={to}
      details={details}
      overflow="wrap"
      end={action}
    />
  )
}
