import type { ScenePace } from '@/components/blocks/HouseScene/HouseScene.variants'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { Switch } from '@/components/ui/Switch/Switch'
import { useIntro } from '@/hooks/useIntro'
import { useWinter } from '@/hooks/useWinter'
import styles from './AppearancePage.module.css'

const paces: { value: ScenePace; label: string }[] = [
  { value: 'full', label: 'Langsam' },
  { value: 'short', label: 'Schnell' },
]

export function AppearancePage() {
  const { winter, setWinter } = useWinter()
  const { introPace, setIntroPace } = useIntro()

  return (
    <Page>
      <PageHeader title="Darstellung" />
      <Switch
        label="Winterbild"
        note="Schnee auf Ladescreen, Login und Favicon"
        checked={winter}
        onChange={setWinter}
      />
      <Switch
        label="Intro beim Öffnen"
        note="Bleibt stehen, bis du tippst"
        checked={introPace !== null}
        onChange={(on) => setIntroPace(on ? 'full' : null)}
      />
      {introPace !== null && (
        <div className={styles.pace}>
          <SegmentedControl
            label="Tempo des Intros"
            options={paces}
            value={introPace}
            onChange={setIntroPace}
          />
        </div>
      )}
    </Page>
  )
}
