import type { Cents } from '@/lib/money'
import type { CostIconName } from '@/lib/costs/icon'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import type { PaletteTone } from '@/styles/tones'

type CostRowProps = {
  title: string
  to: string
  tone: PaletteTone
  icon: CostIconName
  provider: string | null
  period: string | null
  rhythm: { amount: Cents; per: string } | null
  monthly: Cents
  notice: { text: string; soon: boolean } | null
}

export function CostRow({
  title,
  to,
  tone,
  icon,
  provider,
  period,
  rhythm,
  monthly,
  notice,
}: CostRowProps) {
  return (
    <ListRow
      as="li"
      start={<IconTile icon={icon} tone={tone} />}
      title={title}
      to={to}
      overflow="wrap"
      details={[
        provider === null ? null : <span key="provider">{provider}</span>,
        notice === null ? null : (
          <Emphasis key="notice" tone={notice.soon ? 'notice' : null}>
            {notice.text}
          </Emphasis>
        ),
        rhythm === null ? null : (
          <span key="rhythm">
            <MoneyAmount cents={rhythm.amount} precision="euro" /> {rhythm.per}
          </span>
        ),
        period === null ? null : <span key="period">{period}</span>,
      ]}
      amount={<MoneyAmount cents={monthly} precision="euro" />}
      end="im Monat"
    />
  )
}
