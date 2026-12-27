import { useId, useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { Section } from '@/components/ui/Section/Section'
import { useAuth } from '@/data/auth'
import { waitingOnDevice } from '@/data/saveChange'
import styles from './AccountSection.module.css'

export function AccountSection() {
  const { signOut, userId } = useAuth()
  // waiting null: cannot tell
  const [asked, setAsked] = useState<{ owner: string; waiting: number | null } | null>(null)
  const signOutNoteId = useId()

  const askBeforeSigningOut = async () => {
    if (userId === null) return
    const waiting = await waitingOnDevice(userId)
    if (waiting === 0) return void signOut(userId, { discard: false })
    setAsked({ owner: userId, waiting })
  }

  return (
    <Section title="Konto">
      <div>
        <LinkCard
          to="/settings/password"
          icon="lock"
          tone="idle"
          title="Passwort ändern"
          detail={null}
          variant="row"
        />
      </div>
      <div className={styles.signOut}>
        <Button
          variant="danger"
          aria-describedby={signOutNoteId}
          onClick={() => void askBeforeSigningOut()}
        >
          Abmelden
        </Button>
        <FieldNote id={signOutNoteId} kind="hint">
          Meldet nur dieses Gerät ab. Ist ein Gerät weg, Passwort ändern, dann melden sich alle
          anderen ab.
        </FieldNote>
      </div>
      <ConfirmDialog
        open={asked !== null}
        message={
          asked?.waiting === null
            ? 'Ob noch Änderungen auf diesem Gerät warten, lässt sich nicht prüfen.'
            : asked?.waiting === 1
              ? '1 Änderung ist noch nicht beim Server. Abmelden verwirft sie.'
              : `${asked?.waiting} Änderungen sind noch nicht beim Server. Abmelden verwirft sie.`
        }
        detail={
          asked?.waiting === null
            ? undefined
            : 'Das gilt für alle deine Änderungen, die dann noch auf diesem Gerät warten, auch für später dazugekommene.'
        }
        confirmLabel={asked?.waiting === null ? 'Trotzdem abmelden' : 'Verwerfen und abmelden'}
        onConfirm={() => {
          if (asked !== null) void signOut(asked.owner, { discard: asked.waiting !== null })
          setAsked(null)
        }}
        onCancel={() => setAsked(null)}
      />
    </Section>
  )
}
