import { useLayoutEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { CopyField } from '@/components/ui/CopyField/CopyField'
import { Icon } from '@/components/ui/Icon/Icon'
import styles from './ShortcutKeys.module.css'

// Not files of our own: in the Home Screen app iOS replaces the page with their preview, and the key is gone
const shortcuts = [
  {
    name: 'Ins Häusle',
    link: 'https://www.icloud.com/shortcuts/9d398277e524431ca5a92439523bdc0f',
  },
  {
    name: 'Ins Häusle aus App',
    link: 'https://www.icloud.com/shortcuts/fdd59c642daa43faad4f22f330766f6c',
  },
]

type ShortcutKeysProps = {
  identity: string
  secret: string
}

export function ShortcutKeys({ identity, secret }: ShortcutKeysProps) {
  const warning = useRef<HTMLParagraphElement>(null)

  // Layout effect: a passive one waits for the view transition, see useFocusOnChange
  useLayoutEffect(() => {
    warning.current?.focus()
  }, [secret])

  return (
    <div className={styles.keys}>
      <Card tone="active" edge="flat">
        <p ref={warning} className={styles.warning} tabIndex={-1}>
          <Icon name="warning" />
          Den Schlüssel zeigt Häusle nur jetzt. Lade beide Kurzbefehle und trag beim Import jeweils
          Adresse, Kennung und Schlüssel ein.
        </p>
      </Card>
      <div className={styles.downloads}>
        {shortcuts.map(({ name, link }) => (
          <Button key={link} to={link} target="_blank" rel="noreferrer" size="small">
            <Icon name="download-simple" size="s" />„{name}“ laden
          </Button>
        ))}
      </div>
      <CopyField label="Adresse" value={location.origin} />
      <CopyField label="Kennung" value={identity} />
      <CopyField label="Schlüssel" value={secret} />
    </div>
  )
}
