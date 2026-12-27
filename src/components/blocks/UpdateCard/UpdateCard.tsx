import { useId } from 'react'
import { Card } from '@/components/ui/Card/Card'
import { CopyField } from '@/components/ui/CopyField/CopyField'
import type { UpdatePath } from '@/lib/changelog'
import { RELEASE_REPO, updateCommands } from '@/lib/update'
import release from '@/styles/release.module.css'
import styles from './UpdateCard.module.css'

type UpdateCardProps = {
  version: string
  running: string
  checked: string
  path: UpdatePath
}

export function UpdateCard({ version, running, checked, path }: UpdateCardProps) {
  const titleId = useId()

  return (
    <Card>
      <section className={release.card} aria-labelledby={titleId}>
        <header className={release.group}>
          <span className={release.badge}>Update</span>
          <h2 id={titleId} className={release.title}>
            Häusle {version} ist da
          </h2>
          <p className={release.detail}>
            Hier läuft {running}. Nachgesehen {checked}.
          </p>
        </header>
        <div className={release.group}>
          {path.known && path.changes.length > 0 && (
            <>
              <h3 className={release.groupTitle}>Das bringt das Update</h3>
              <ul className={release.items}>
                {path.changes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </>
          )}
          <a
            className={styles.link}
            href={`https://github.com/${RELEASE_REPO}/releases`}
            target="_blank"
            rel="noreferrer"
          >
            Alle Änderungen auf GitHub
          </a>
        </div>
        <div className={styles.install}>
          <h3 className={release.groupTitle}>So spielst du das Update ein</h3>
          {!path.known && (
            <p className={release.detail}>
              Ob vorher etwas von Hand zu tun ist, ließ sich nicht prüfen. Lies auf GitHub bei jeder
              Version nach {running}, was vor dem Update zu tun ist, und spiel das Update nach
              „Update von Hand“ in der Anleitung unten ein.
            </p>
          )}
          {path.known && path.steps.length > 0 && (
            <>
              <p className={release.detail}>Vorher von Hand, der Reihe nach:</p>
              {/* role restores list semantics in Safari, the list is a flex container */}
              <ol role="list" className={styles.ordered}>
                {path.steps.map((step) => (
                  <li key={`${step.version} ${step.item}`}>
                    {step.version}: {step.item}
                  </li>
                ))}
              </ol>
            </>
          )}
          <p className={release.detail}>
            Erstelle zuerst eine vollständige Sicherung. Der Server legt vor dem Start zusätzlich
            eine Kopie der Datenbank ab.
          </p>
          <a
            className={styles.link}
            href={`https://github.com/${RELEASE_REPO}/blob/main/BETRIEB.md#update`}
            target="_blank"
            rel="noreferrer"
          >
            Anleitung zu Update und Sicherung
          </a>
          {path.known && (
            <>
              <p className={release.detail}>
                Auf dem Server im Ordner von Häusle, nacheinander. Eigene Anpassungen gehören in
                compose.override.yaml und .env:
              </p>
              {updateCommands(version).map((command) => (
                <CopyField key={command.label} {...command} labelDisplay="hidden" />
              ))}
              <p className={release.detail}>
                Scheitert ein Befehl, ändern die folgenden nichts. Erst der letzte ersetzt
                compose.yaml und behält die bisherige als compose.previous.yaml. Startet die App
                danach nicht, den letzten Befehl wiederholen. Hilft das nicht, steht in der
                Anleitung oben, wie es mit einem korrigierten Release oder zurück zum alten Stand
                geht.
              </p>
            </>
          )}
        </div>
      </section>
    </Card>
  )
}
