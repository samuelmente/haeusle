import type { Cents } from '@/lib/money'
import type { MoneyPrecision } from './MoneyAmount.variants'
import styles from './MoneyAmount.module.css'

type MoneyAmountProps = {
  cents: Cents
  precision?: MoneyPrecision
}

const formats = {
  cent: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }),
  euro: new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }),
} satisfies Record<MoneyPrecision, Intl.NumberFormat>

export function MoneyAmount({ cents, precision = 'cent' }: MoneyAmountProps) {
  return <span className={styles.amount}>{formats[precision].format(cents / 100)}</span>
}
