import { useId } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { Section } from '@/components/ui/Section/Section'
import type { PushState } from '@/data/push'
import { useDevices } from '@/hooks/useDevices'
import { isPhone } from '@/lib/push/device'

const hereNotes: Record<Exclude<PushState, 'on'>, string> = {
  unsupported:
    'Dieses Gerät. Mitteilungen gehen auf dem iPhone erst, wenn Häusle auf dem Home-Bildschirm liegt.',
  blocked:
    'Dieses Gerät. Mitteilungen sind abgelehnt, erlauben lässt es sich nur in den Einstellungen des Geräts.',
  off: 'Dieses Gerät, ohne Mitteilungen',
}

const deviceIcon = (name: string) => (
  <IconTile icon={isPhone(name) ? 'device-mobile' : 'laptop'} tone="idle" />
)

export function DevicesSection() {
  const { devices, busy, problem, allow, remove } = useDevices()
  const problemId = useId()
  const described = problem === null ? undefined : problemId

  return (
    <Section title="Geräte" note="Hier kommen deine Mitteilungen an.">
      {devices !== null && (
        <ul role="list" aria-label="Geräte">
          {devices.here !== 'on' && (
            <ListRow
              as="li"
              start={deviceIcon(devices.nameHere)}
              title={devices.nameHere}
              to={null}
              details={[hereNotes[devices.here]]}
              overflow="wrap"
              end={
                devices.here === 'off' && (
                  <Button
                    size="small"
                    onClick={() => void allow()}
                    disabled={busy}
                    aria-describedby={described}
                  >
                    Erlauben
                  </Button>
                )
              }
            />
          )}
          {devices.list.map((device) => (
            <ListRow
              key={device.id}
              as="li"
              start={deviceIcon(device.name)}
              title={device.name}
              to={null}
              details={[device.here ? 'Dieses Gerät, Mitteilungen an' : 'Mitteilungen an']}
              end={
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => void remove(device)}
                  disabled={busy}
                  aria-label={`${device.name} entfernen`}
                  aria-describedby={described}
                >
                  Entfernen
                </Button>
              }
            />
          ))}
        </ul>
      )}
      <FieldNote id={problemId} kind="error">
        {problem}
      </FieldNote>
    </Section>
  )
}
