# Entwicklung

So startest du Häusle auf deinem Rechner, um am Code zu arbeiten. Die App ist mit React und TypeScript gebaut, `jobs` läuft mit Node, die Daten liegen in [PocketBase](https://pocketbase.io).

## Starten

1. Installiere Node in der Version aus `.nvmrc` und führe `npm install` aus. Die Warnung zum blockierten Install-Skript von `fsevents` ist unbedenklich
2. Lade PocketBase mit `npm run pb:install`
3. Kopiere `jobs/.env.example` nach `jobs/.env.local`. Trag bei `JOBS_EMAIL` eine erfundene E-Mail ein und bei `JOBS_PASSWORD` die Ausgabe von `openssl rand -hex 32`
4. Starte beim ersten Mal so, damit PocketBase das Konto für `jobs` anlegt:

   ```sh
   set -a && . jobs/.env.local && set +a && npm start
   ```

5. Öffne `http://localhost:5173` und leg die erste Person an

Danach reicht `npm start`. Es startet PocketBase, `jobs` und die App zusammen.

## Wo was liegt

- `src`: die App, Berechnungen in `src/lib`, Zugriff auf die Daten in `src/data`
- `jobs`: der Hintergrunddienst
- `pb_migrations`: der Aufbau der Datenbank, `pb_hooks`: Regeln beim Speichern und die Einrichtung
- `deploy`: die Dockerfiles beider Images

## Kurzbefehle bauen

Die App lädt beide Kurzbefehle fürs iPhone über iCloud. Ihr Quellcode liegt in `scripts/shortcutFile.ts`, `scripts/pageScript.ts` und `scripts/shortcutPage.js`. Selbst bauen kannst du sie nur am Mac, weil erst die App Kurzbefehle sie signiert:

```sh
npm run shortcut:file -- <Ordner>
```

Im Ordner liegen danach zwei Dateien zum Importieren. Der Import fragt nach Adresse, Kennung und Schlüssel, wie in [Betrieb](BETRIEB.md#kurzbefehle-fürs-iphone) beschrieben.

## Änderungen vorschlagen

Dieses Repo bekommt bei jedem Release einen Commit mit dem Stand dieser Version, die Entwicklung läuft woanders. Pull Requests werden deshalb nicht gemergt. Was passt, kommt von Hand in ein späteres Release. Schreib vor einer größeren Änderung am besten zuerst ein Issue.
