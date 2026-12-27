import { useId, useState } from 'react'
import { ShortcutKeys } from '@/components/blocks/ShortcutKeys/ShortcutKeys'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { shortcutLimits, type Shortcut } from '@/data/shortcuts'
import styles from './ShortcutsPage.module.css'
import { useShortcuts } from '@/hooks/useShortcuts'

export function ShortcutsPage() {
  const { shortcuts, added, busy, problem, add, remove, hideKey } = useShortcuts()
  const [asking, setAsking] = useState<Shortcut | null>(null)
  const problemId = useId()
  const described = problem === null ? undefined : problemId

  return (
    <Page>
      <PageHeader
        title="Kurzbefehle"
        note="Neue Einkäufe übers Teilen-Menü anlegen. Ein Zugang pro Gerät, nur du siehst deine Zugänge."
        noteSize="small"
      />
      {shortcuts !== null && shortcuts.length > 0 && (
        <ul role="list" aria-label="Kurzbefehle">
          {shortcuts.map((shortcut) => (
            <ListRow
              key={shortcut.id}
              as="li"
              start={<IconTile icon="export" tone="idle" />}
              title={shortcut.name}
              to={null}
              details={[]}
              end={
                <Button
                  variant="ghost"
                  size="small"
                  onClick={() => setAsking(shortcut)}
                  disabled={busy}
                  aria-label={`${shortcut.name} entfernen`}
                  aria-describedby={described}
                >
                  Entfernen
                </Button>
              }
            />
          ))}
        </ul>
      )}
      {added !== null && (
        <Card>
          <div className={styles.added}>
            <p className={styles.addedTitle}>{added.name} ist angelegt</p>
            <ShortcutKeys identity={added.identity} secret={added.key} />
            <span className={styles.hide}>
              <Button
                variant="ghost"
                size="small"
                onClick={(event) => {
                  event.currentTarget.closest('main')?.focus({ preventScroll: true })
                  hideKey()
                }}
              >
                Eingetragen, ausblenden
              </Button>
            </span>
          </div>
        </Card>
      )}
      <QuickAdd
        variant="field"
        label="Neuer Zugang für"
        labelDisplay="visible"
        placeholder="Gerätename, etwa iPad Küche"
        submitLabel="Zugang anlegen"
        maxLength={shortcutLimits.name}
        onAdd={(name) => {
          if (busy) return false
          void add(name)
        }}
      />
      <FieldNote id={problemId} kind="error">
        {problem}
      </FieldNote>
      <ConfirmDialog
        open={asking !== null}
        message={`${asking?.name ?? ''} entfernen?`}
        detail="Die Kurzbefehle auf diesem Gerät legen danach nichts mehr an. Eure Einkäufe bleiben."
        confirmLabel="Entfernen"
        onConfirm={() => {
          if (asking !== null) void remove(asking)
          setAsking(null)
        }}
        onCancel={() => setAsking(null)}
      />
    </Page>
  )
}
