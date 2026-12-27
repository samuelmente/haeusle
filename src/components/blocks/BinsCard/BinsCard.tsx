import { useState, type AnimationEvent } from 'react'
import { Link } from 'react-router'
import { BinScene } from '@/components/blocks/BinScene/BinScene'
import { Companion } from '@/components/blocks/Companion/Companion'
import type { CompanionAnimal } from '@/components/blocks/Companion/Companion.variants'
import { Card } from '@/components/ui/Card/Card'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { RowText } from '@/components/ui/RowText/RowText'
import type { BinsCardNext, BinsCardRow } from '@/lib/bins/cardRows'
import styles from './BinsCard.module.css'

type BinsCardProps = {
  rows: readonly BinsCardRow[]
  next: BinsCardNext | null
  to: string | null
  notice: { text: string; to: string; linkLabel: string } | null
  companionPeeks: boolean
  companion: CompanionAnimal
  onToggle: (row: BinsCardRow, done: boolean) => void
}

const waveLabel = {
  teddy: 'Dem Teddy winken',
  cat: 'Der Katze winken',
} satisfies Record<CompanionAnimal, string>

const doneLabel: Record<BinsCardRow['kind'], string> = {
  put_out: 'rausgestellt',
  put_back: 'zurückgestellt',
  take_away: 'weggebracht',
}

export function BinsCard({
  rows,
  next,
  to,
  notice,
  companionPeeks,
  companion,
  onToggle,
}: BinsCardProps) {
  const [waving, setWaving] = useState(false)

  // animationend from inside the companion bubbles up here too
  function handleAnimationEnd(event: AnimationEvent<HTMLButtonElement>) {
    if (event.target === event.currentTarget) setWaving(false)
  }

  return (
    <section className={styles.card} aria-label="Müll">
      {companionPeeks && (
        <button
          type="button"
          className={styles.companion}
          data-waving={waving}
          aria-label={waveLabel[companion]}
          onClick={() => setWaving(true)}
          onAnimationEnd={handleAnimationEnd}
        >
          <Companion companion={companion} pose={waving ? 'wave' : 'peek'} />
        </button>
      )}
      <div className={styles.front}>
        <Card padding="none">
          {rows.length === 0 && next !== null && (
            <div className={styles.row}>
              <BinScene bins={next.bins} place="wall" />
              <p className={styles.text}>
                <span className={styles.note}>{next.note}</span>
                <RowText title={next.title} to={to} done={false} details={[]} overflow="wrap" />
              </p>
            </div>
          )}
          {rows.length > 0 && (
            <ul role="list" className={styles.rows}>
              {rows.map((row) => (
                // Not keyed by title: a bin left out gets a second row at its next pickup
                <li
                  key={`${row.kind} ${row.ids.join(' ')}`}
                  className={styles.row}
                  data-kind={row.kind}
                  data-done={row.done}
                >
                  <BinScene
                    bins={row.bins}
                    place={(row.kind === 'put_back') === row.done ? 'wall' : 'street'}
                  />
                  <p className={styles.text}>
                    <span className={styles.note}>{row.note}</span>
                    <RowText title={row.title} to={to} done={false} details={[]} overflow="wrap" />
                  </p>
                  <Checkbox
                    checked={row.done}
                    onChange={(done) => onToggle(row, done)}
                    label={`${row.title} ${doneLabel[row.kind]}`}
                  />
                </li>
              ))}
            </ul>
          )}
          {notice !== null && (
            <p className={styles.notice}>
              <span>{notice.text}</span>
              <Link to={notice.to} className={styles.noticeLink}>
                {notice.linkLabel}
              </Link>
            </p>
          )}
        </Card>
      </div>
    </section>
  )
}
