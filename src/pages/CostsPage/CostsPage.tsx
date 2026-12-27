import { ViewTransition } from 'react'
import { ContractNotice } from '@/components/blocks/ContractNotice/ContractNotice'
import { CostRow } from '@/components/blocks/CostRow/CostRow'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { KeyFigures } from '@/components/ui/KeyFigures/KeyFigures'
import { ListGroup } from '@/components/ui/ListGroup/ListGroup'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import { Section } from '@/components/ui/Section/Section'
import {
  useRecurringCostActions,
  useRecurringCosts,
  type RecurringCost,
} from '@/data/recurringCosts'
import { useDeferredHere } from '@/data/elsewhere'
import { useToday } from '@/hooks/useToday'
import { shortDay } from '@/lib/calendarDay'
import { contractLine, nextNotice, soonCancellable } from '@/lib/costs/contract'
import { endContract } from '@/lib/costs/newAmount'
import { categoryLabels, costGroups, costRowView } from '@/lib/costs/overview'
import rowStyles from '@/styles/rows.module.css'

export function CostsPage() {
  const { costs: currentCosts, loadOlder } = useRecurringCosts()
  const { cancelContract, renewContract } = useRecurringCostActions()
  // The cache updates outside a transition. Deferred, an own change glides instead of jumping
  const costs = useDeferredHere(currentCosts)
  const today = useToday()
  const { groups, ended, monthly, running } = costGroups(costs, today)
  const next = nextNotice(costs, today)
  const soon = soonCancellable(costs, today)

  const rows = (list: readonly RecurringCost[]) =>
    list.map((cost) => (
      <ViewTransition key={cost.id} name={`cost-${cost.id}`}>
        <CostRow
          title={cost.title}
          to={`/costs/${cost.id}`}
          tone={cost.tone}
          icon={cost.icon}
          provider={cost.provider}
          notice={contractLine(cost, today)}
          {...costRowView(cost, today)}
        />
      </ViewTransition>
    ))

  return (
    <Page>
      <PageHeader title="Fixkosten" note="Posten, Laufzeiten und Kündigungsfristen" />

      <KeyFigures
        figures={[
          { label: 'Posten', value: <RollingNumber value={running} /> },
          { label: 'Im Monat', value: <MoneyAmount cents={monthly} precision="euro" /> },
          ...(next === null ? [] : [{ label: 'Kündigen bis', value: shortDay(next.day, today) }]),
        ]}
      />

      {soon.length > 0 && (
        <Section title="Bald kündbar" spacing="small">
          {soon.map(({ contract, text }) => (
            <ViewTransition key={contract.id} name={`notice-${contract.id}`}>
              <ContractNotice
                title={contract.title}
                to={`/costs/${contract.id}`}
                tone={contract.tone}
                icon={contract.icon}
                provider={contract.provider}
                text={text}
                laterAmounts={endContract(costs, contract).takenBack.length}
                onCancel={() => cancelContract(contract)}
                onRenew={contract.renewal_months === null ? null : () => renewContract(contract)}
              />
            </ViewTransition>
          ))}
        </Section>
      )}

      {groups.length === 0 && <p className={rowStyles.empty}>Noch keine Posten.</p>}

      {groups.map((group) => (
        <ListGroup
          key={group.category}
          title={categoryLabels[group.category]}
          count={group.costs.length}
          aside={
            group.from ?? (
              <>
                <MoneyAmount cents={group.monthly} precision="euro" /> im Monat
              </>
            )
          }
        >
          <ul role="list">{rows(group.costs)}</ul>
        </ListGroup>
      ))}

      <ListGroup
        title="Beendet"
        count={ended.length}
        fold="folded"
        older={{ label: 'Ältere laden', onLoad: loadOlder }}
      >
        <ul role="list">{rows(ended)}</ul>
      </ListGroup>

      <Button to="/costs/new">
        <Icon name="plus" />
        Posten anlegen
      </Button>
    </Page>
  )
}
