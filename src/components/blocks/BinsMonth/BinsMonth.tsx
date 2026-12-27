import { useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { Icon } from '@/components/ui/Icon/Icon'
import { Section } from '@/components/ui/Section/Section'
import type { MonthDay } from '@/lib/bins/month'
import type { CalendarDay } from '@/lib/calendarDay'
import styles from './BinsMonth.module.css'

type BinsMonthProps = {
  title: string
  offset: number
  days: readonly MonthDay[]
  today: CalendarDay
  onPrevious: (() => void) | null
  onNext: (() => void) | null
}

const weekdays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

export function BinsMonth({ title, offset, days, today, onPrevious, onNext }: BinsMonthProps) {
  const pickupDays = days.filter((day) => day.pickups.length > 0)
  const [chosen, setChosen] = useState<CalendarDay | null>(null)
  const selected =
    days.find((day) => day.date === chosen) ??
    pickupDays.find((day) => day.date >= today) ??
    pickupDays.at(-1)

  const turn = (toMonth: (() => void) | null) => {
    if (toMonth === null) return
    setChosen(null)
    toMonth()
  }

  // aria-disabled, because a disabled arrow would lose the focus in the last month
  return (
    <Section
      title={title}
      head="center"
      action={
        <div className={styles.turn}>
          <Button
            size="icon"
            aria-label="Vorheriger Monat"
            aria-disabled={onPrevious === null}
            onClick={() => turn(onPrevious)}
          >
            <Icon name="caret-left" size="s" />
          </Button>
          <Button
            size="icon"
            aria-label="Nächster Monat"
            aria-disabled={onNext === null}
            onClick={() => turn(onNext)}
          >
            <Icon name="caret-right" size="s" />
          </Button>
        </div>
      }
    >
      <Card padding="small">
        <ol role="list" className={styles.grid}>
          {weekdays.map((weekday) => (
            <li key={weekday} className={styles.weekday} aria-hidden="true">
              {weekday}
            </li>
          ))}
          {days.map((day, index) => (
            <li
              key={day.date}
              className={styles.cell}
              style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
              data-past={day.date < today}
              data-today={day.date === today}
            >
              <button
                type="button"
                className={styles.day}
                aria-pressed={day === selected}
                aria-label={
                  day.pickups.length > 0
                    ? `${day.label}: ${day.pickups.map((bin) => bin.name).join(', ')}`
                    : day.label
                }
                onClick={() => setChosen(day.date)}
              >
                <span>{day.day}</span>
                <span className={styles.marks}>
                  {day.pickups.map((bin) => (
                    <span key={bin.name} className={styles.mark} data-color={bin.color} />
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className={styles.detail} aria-live="polite">
          {selected === undefined ? (
            'Keine Abholung in diesem Monat'
          ) : (
            <>
              <strong className={styles.detailDay}>{selected.label}</strong>
              {selected.pickups.length === 0 && <span>Keine Abholung</span>}
              {selected.pickups.map((bin) => (
                <span key={bin.name} className={styles.detailBin}>
                  <span className={styles.mark} data-color={bin.color} />
                  {bin.name}
                </span>
              ))}
            </>
          )}
        </p>
      </Card>
    </Section>
  )
}
