import { useState } from 'react'
import { BinRow } from '@/components/blocks/BinRow/BinRow'
import { BinsCard } from '@/components/blocks/BinsCard/BinsCard'
import { BinsImportFooter } from '@/components/blocks/BinsImportFooter/BinsImportFooter'
import { BinsMonth } from '@/components/blocks/BinsMonth/BinsMonth'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Section } from '@/components/ui/Section/Section'
import { Page } from '@/components/ui/Page/Page'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { binLimits, useBins } from '@/data/bins'
import { useRecurringCosts } from '@/data/recurringCosts'
import { useBinsCard } from '@/hooks/useBinsCard'
import { useCompanion } from '@/data/people'
import { useToday } from '@/hooks/useToday'
import { lastPickupDate } from '@/lib/bins/calendar'
import { monthOf, shiftMonth } from '@/lib/calendarDay'
import { linkedYearlyAmount } from '@/lib/costs/link'
import { drawnBin } from '@/lib/bins/drawn'
import { calendarCoverage } from '@/lib/bins/importView'
import { binsMonth } from '@/lib/bins/month'
import { binNameTaken, takenBinName } from '@/lib/bins/names'
import { nextNote } from '@/lib/bins/next'

const problems = { name: takenBinName }

export function BinsPage() {
  const { bins, pickups, setDone, addBin } = useBins()
  const { errorOf, settle } = useRejectedFields(problems)
  const { costs } = useRecurringCosts()
  const today = useToday()
  const card = useBinsCard()
  const companion = useCompanion()

  const firstMonth = monthOf(today)
  const last = lastPickupDate(pickups)
  const lastMonth = last === null || last < today ? firstMonth : monthOf(last)
  const [month, setMonth] = useState(firstMonth)
  const shown = binsMonth(month, pickups, bins)

  return (
    <Page>
      <PageHeader title="Müll" />

      {(card.rows.length > 0 || card.next !== null) && (
        <BinsCard
          rows={card.rows}
          next={card.next}
          to={null}
          notice={null}
          companionPeeks={card.companionPeeks}
          companion={companion}
          onToggle={(row, done) => setDone(row.kind, row.ids, done)}
        />
      )}

      <BinsMonth
        title={shown.title}
        offset={shown.offset}
        days={shown.days}
        today={today}
        onPrevious={month > firstMonth ? () => setMonth(shiftMonth(month, -1)) : null}
        onNext={month < lastMonth ? () => setMonth(shiftMonth(month, 1)) : null}
      />

      <Section title="Tonnen">
        <ul role="list">
          {bins.map((bin) => {
            const fee = linkedYearlyAmount(costs, bin.recurring_cost, today)
            return (
              <BinRow
                key={bin.id}
                name={bin.name}
                bin={drawnBin(bin)}
                details={[
                  <span key="next">{nextNote(bin, pickups, today)}</span>,
                  fee === null ? null : (
                    <span key="fee">
                      <MoneyAmount cents={fee} precision="euro" /> im Jahr
                    </span>
                  ),
                ]}
                to={null}
                action={
                  <Button
                    to={`/bins/${bin.id}`}
                    state={{ from: '/bins' }}
                    variant="ghost"
                    size="icon"
                    aria-label={`${bin.name} bearbeiten`}
                  >
                    <Icon name="pencil-simple" size="s" />
                  </Button>
                }
              />
            )
          })}
        </ul>
        <QuickAdd
          variant="field"
          label="Neue Tonne"
          placeholder="Neue Tonne"
          submitLabel="Tonne hinzufügen"
          maxLength={binLimits.name}
          error={errorOf('name')}
          onAdd={(name) => {
            const exists = binNameTaken(bins, name, null)
            settle(['name'], exists ? ['name'] : [])
            if (exists) return false
            addBin(name)
          }}
        />
      </Section>

      <BinsImportFooter coverage={calendarCoverage(bins, pickups)} />
    </Page>
  )
}
