import { useId, type ReactNode } from 'react'
import { ShortcutKeys } from '@/components/blocks/ShortcutKeys/ShortcutKeys'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import type { DuotoneIconName, IconTone } from '@/components/ui/Icon/Icon.variants'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { usePeople } from '@/data/people'
import { thisDeviceName } from '@/data/push'
import { useModules } from '@/data/settings'
import { shortcutLimits } from '@/data/shortcuts'
import type { ModuleKey } from '@/lib/modules'
import type { DeviceParts } from '@/lib/push/device'
import { useDevices } from '@/hooks/useDevices'
import { useShortcuts } from '@/hooks/useShortcuts'
import styles from './SetupPage.module.css'

export function DeviceStep({ parts }: { parts: DeviceParts }) {
  return (
    <div className={styles.step}>
      {parts.home && <HomeScreenCard />}
      {parts.push && <PushCard />}
      {parts.shortcut && <ShortcutCard />}
      <p className={styles.note}>Diesen Schritt siehst du auf jedem neuen Gerät einmal.</p>
    </div>
  )
}

type DeviceCardProps = { icon: DuotoneIconName; tone: IconTone; title: string; children: ReactNode }

function DeviceCard({ icon, tone, title, children }: DeviceCardProps) {
  const titleId = useId()
  return (
    <section aria-labelledby={titleId}>
      <Card>
        <div className={styles.deviceCard}>
          <div className={styles.deviceHead}>
            <IconTile icon={icon} tone={tone} />
            <h2 id={titleId} className={styles.deviceTitle}>
              {title}
            </h2>
          </div>
          {children}
        </div>
      </Card>
    </section>
  )
}

function HomeScreenCard() {
  return (
    <DeviceCard icon="device-mobile" tone="sky" title="Zum Home-Bildschirm">
      <ol className={styles.howTo}>
        <li>In Safari unten auf Teilen tippen</li>
        <li>Zum Home-Bildschirm wählen</li>
        <li>Häusle vom Home-Bildschirm aus öffnen</li>
      </ol>
      <p className={styles.note}>Nur so kann Häusle auf dem iPhone Mitteilungen schicken.</p>
    </DeviceCard>
  )
}

function pushTopics(isOn: (key: ModuleKey) => boolean) {
  const topics = [
    'Fällige Todos',
    ...(isOn('bins') ? ['Tonnen am Vorabend'] : []),
    ...(isOn('shopping') ? ['Lieferungen'] : []),
  ]
  return topics.length === 1
    ? `${topics[0]}.`
    : `${topics.slice(0, -1).join(', ')} und ${topics.at(-1)}.`
}

function PushCard() {
  const { devices, busy, problem, allow } = useDevices()
  const { isOn } = useModules()
  const problemId = useId()

  return (
    <DeviceCard icon="bell" tone="honey" title="Mitteilungen">
      <p>{pushTopics(isOn)} Welche genau, wählst du in den Einstellungen.</p>
      {devices?.here === 'on' && <p className={styles.note}>Mitteilungen sind an.</p>}
      {devices?.here === 'blocked' && (
        <p className={styles.note}>
          Mitteilungen sind abgelehnt, erlauben lässt es sich nur in den Einstellungen des Geräts.
        </p>
      )}
      {(devices === null || devices.here === 'off') && (
        <span className={styles.action}>
          <Button
            onClick={() => void allow()}
            disabled={devices === null || busy}
            aria-describedby={problem === null ? undefined : problemId}
          >
            Mitteilungen erlauben
          </Button>
        </span>
      )}
      <FieldNote id={problemId} kind="error">
        {problem}
      </FieldNote>
    </DeviceCard>
  )
}

function ShortcutCard() {
  const { signedInPerson } = usePeople()
  const { added, busy, problem, add } = useShortcuts()
  const problemId = useId()
  const name = `${thisDeviceName()} ${signedInPerson.name}`.slice(0, shortcutLimits.name)

  return (
    <DeviceCard icon="export" tone="sage" title="Kurzbefehle fürs Teilen-Menü">
      <p>Schick einen Artikel aus Safari oder einer Shop-App direkt in den Einkauf.</p>
      {added === null ? (
        <span className={styles.action}>
          <Button
            onClick={() => void add(name)}
            disabled={busy}
            aria-describedby={problem === null ? undefined : problemId}
          >
            Zugang anlegen
          </Button>
        </span>
      ) : (
        <ShortcutKeys identity={added.identity} secret={added.key} />
      )}
      <FieldNote id={problemId} kind="error">
        {problem}
      </FieldNote>
    </DeviceCard>
  )
}
