import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import type { CalendarDay } from '@/lib/calendarDay'
import { costChoices, type ChoosableCost } from '@/lib/costs/link'
import type { CostChoiceKind } from './CostChoice.variants'

type Cost = ChoosableCost & { title: string }

type CostChoiceProps = {
  kind: CostChoiceKind
  costs: readonly Cost[]
  value: string | null
  today: CalendarDay
  onChange: (cost: string | null) => void
}

const texts = {
  waste: { label: 'Gebühr', hint: 'Gebühren kommen aus Posten der Art Abfall unter Fixkosten.' },
  maintenance: { label: 'Posten', hint: 'Posten kommen aus Fixkosten mit der Art Wartung.' },
} satisfies Record<CostChoiceKind, { label: string; hint: string }>

export function CostChoice({ kind, costs, value, today, onChange }: CostChoiceProps) {
  const choices = costChoices(costs, kind, value, today)

  return (
    <ChipGroup
      label={texts[kind].label}
      hint={choices.length === 0 && texts[kind].hint}
      options={choices.map((cost) => ({ value: cost.id, label: cost.title }))}
      none={{ label: 'Keine', onSelect: () => onChange(null) }}
      value={value}
      onChange={onChange}
    />
  )
}
