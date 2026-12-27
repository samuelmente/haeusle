import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import type { CostIconName } from '@/lib/costs/icon'
import { counted } from '@/lib/counted'
import type { PaletteTone } from '@/styles/tones'
import styles from './ContractNotice.module.css'

type ContractNoticeProps = {
  title: string
  to: string
  tone: PaletteTone
  icon: CostIconName
  provider: string | null
  text: string
  // Amounts after the term, which go with the cancellation
  laterAmounts: number
  onCancel: () => void
  // Without a renewal the form sets a new term
  onRenew: (() => void) | null
}

export function ContractNotice({
  title,
  to,
  tone,
  icon,
  provider,
  text,
  laterAmounts,
  onCancel,
  onRenew,
}: ContractNoticeProps) {
  const [confirming, setConfirming] = useState(false)

  return (
    <Card tone="active">
      <article className={styles.notice}>
        <IconTile icon={icon} tone={tone} />
        <h3 className={styles.title}>
          <Link to={to} data-link="quiet">
            {provider === null ? title : `${title} bei ${provider}`}
          </Link>
        </h3>
        <p className={styles.text}>
          <Emphasis tone="notice">{text}</Emphasis>
        </p>
        <footer className={styles.actions}>
          {onRenew === null ? (
            <Button to={to} size="small">
              Neue Laufzeit
            </Button>
          ) : (
            <Button size="small" onClick={onRenew}>
              Läuft weiter
            </Button>
          )}
          <Button
            variant="primary"
            size="small"
            onClick={laterAmounts > 0 ? () => setConfirming(true) : onCancel}
          >
            Gekündigt
          </Button>
        </footer>
      </article>
      <ConfirmDialog
        open={confirming}
        message={`„${title}“ gekündigt?`}
        detail={`${counted(laterAmounts, 'Betrag', 'Beträge') ?? ''} nach dem Laufzeitende ${laterAmounts === 1 ? 'wird' : 'werden'} gelöscht.`}
        confirmLabel={laterAmounts === 1 ? 'Betrag löschen' : 'Beträge löschen'}
        onConfirm={() => {
          setConfirming(false)
          onCancel()
        }}
        onCancel={() => setConfirming(false)}
      />
    </Card>
  )
}
