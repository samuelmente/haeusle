import { Button } from '@/components/ui/Button/Button'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { MonthBar } from '@/components/ui/MonthBar/MonthBar'
import { longDay, type CalendarDay } from '@/lib/calendarDay'
import type { Cents } from '@/lib/money'
import type { BarMonth } from '@/lib/recurring/monthBar'
import type { DueLabel } from '@/lib/todos/dueLabel'
import type { PaletteTone } from '@/styles/tones'
import styles from './RecurringPlanRow.module.css'

type RecurringPlanRowProps = {
  title: string
  icon: DuotoneIconName
  tone: PaletteTone
  paused: boolean
  due: DueLabel | null
  room: string | null
  months: readonly BarMonth[]
  monthsLabel: string
  interval: string
  lead: string
  assignee: string
  // A linked cost shows its amount in a year, the task's own cost is per round
  cost: { amount: Cents; per: 'round' | 'year' } | null
  anchorDate: CalendarDay
  nextDate: CalendarDay | null
  note: string | null
  to: string
  onPauseChange: (paused: boolean) => void
}

export function RecurringPlanRow({
  title,
  icon,
  tone,
  paused,
  due,
  room,
  months,
  monthsLabel,
  interval,
  lead,
  assignee,
  cost,
  anchorDate,
  nextDate,
  note,
  to,
  onPauseChange,
}: RecurringPlanRowProps) {
  return (
    <li className={styles.row}>
      <details className={styles.plan}>
        <summary className={styles.summary} data-paused={paused}>
          <span className={styles.icon}>
            <IconTile icon={icon} tone={tone} />
          </span>
          <span className={styles.title}>{title}</span>
          {due !== null && (
            <span className={styles.due}>
              <Emphasis tone={due.urgent ? 'urgent' : null}>{due.label}</Emphasis>
            </span>
          )}
          <span className={styles.detail}>
            {[paused ? 'Pausiert' : interval, room].filter((part) => part !== null).join(' · ')}
          </span>
          <span className={styles.bar}>
            <MonthBar months={months} label={monthsLabel} tone={tone} />
          </span>
        </summary>
        <div className={styles.content}>
          <dl className={styles.facts}>
            <div>
              <dt className={styles.label}>Rhythmus</dt>
              <dd>{interval}</dd>
            </div>
            <div>
              <dt className={styles.label}>Erinnerung</dt>
              <dd>{lead}</dd>
            </div>
            <div>
              <dt className={styles.label}>Zuständig</dt>
              <dd>{assignee}</dd>
            </div>
            {cost !== null && (
              <div>
                <dt className={styles.label}>
                  {cost.per === 'round' ? 'Kosten pro Mal' : 'Kosten im Jahr'}
                </dt>
                <dd>
                  <MoneyAmount cents={cost.amount} />
                </dd>
              </div>
            )}
            <div>
              <dt className={styles.label}>Plan zählt ab</dt>
              <dd>{longDay(anchorDate)}</dd>
            </div>
            {nextDate !== null && (
              <div>
                <dt className={styles.label}>Nächstes Mal</dt>
                <dd>{longDay(nextDate)}</dd>
              </div>
            )}
            {note !== null && (
              <div className={styles.wide}>
                <dt className={styles.label}>Notiz</dt>
                <dd className={styles.note}>{note}</dd>
              </div>
            )}
          </dl>
          <div className={styles.actions}>
            <Button to={to} variant="ghost">
              Bearbeiten
            </Button>
            <Button variant="ghost" onClick={() => onPauseChange(!paused)}>
              {paused ? 'Fortsetzen' : 'Pausieren'}
            </Button>
          </div>
        </div>
      </details>
    </li>
  )
}
