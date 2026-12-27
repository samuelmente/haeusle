import type { CSSProperties } from 'react'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { Icon } from '@/components/ui/Icon/Icon'
import type { CostIconName } from '@/lib/costs/icon'
import type { Cost, MonthCosts } from '@/lib/costs/month'
import { categoryLabels } from '@/lib/costs/overview'
import type { PaletteTone } from '@/styles/tones'
import styles from './CostsSummary.module.css'

type SummaryCost = Cost & { id: string; title: string; icon: CostIconName; tone: PaletteTone }

type CostsSummaryProps = MonthCosts<SummaryCost>

const directionWords = { more: 'mehr', less: 'weniger' } as const

function Change({ change }: { change: NonNullable<MonthCosts['change']> }) {
  return (
    <p className={styles.change} data-direction={change.direction}>
      {change.direction === 'same' ? (
        `Wie im ${change.month}`
      ) : (
        <>
          <MoneyAmount cents={change.amount} precision="euro" /> {directionWords[change.direction]}{' '}
          als im {change.month}
        </>
      )}
    </p>
  )
}

export function CostsSummary({ month, total, categories, change }: CostsSummaryProps) {
  return (
    <div className={styles.summary}>
      <p className={styles.label}>{month}</p>
      <p className={styles.total}>
        <MoneyAmount cents={total} precision="euro" />
      </p>
      {change !== null && <Change change={change} />}
      {categories.length > 0 && (
        <>
          <div className={styles.bar} aria-hidden="true">
            {categories
              .flatMap(({ costs }) => costs)
              .map((cost) => (
                <span
                  key={cost.id}
                  className={styles.segment}
                  data-tone={cost.tone}
                  style={{ '--share': cost.amount } as CSSProperties}
                />
              ))}
          </div>
          <dl className={styles.legend}>
            {categories.map(({ category, amount, costs }) => (
              <div key={category} className={styles.entry}>
                <dt>{categoryLabels[category]}</dt>
                <dd className={styles.amount}>
                  <MoneyAmount cents={amount} precision="euro" />
                </dd>
                <dd>
                  <ul role="list" className={styles.costs}>
                    {costs.map((cost) => (
                      <li key={cost.id} className={styles.cost}>
                        <Icon name={cost.icon} weight="duotone" tone={cost.tone} size="s" />
                        <span className={styles.text}>
                          {cost.title}
                          {costs.length > 1 && (
                            <>
                              {' '}
                              <MoneyAmount cents={cost.amount} precision="euro" />
                            </>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  )
}
