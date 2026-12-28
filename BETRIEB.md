# Betrieb

Alles, was du nach dem Einrichten irgendwann brauchst. Wie du Häusle einrichtest, steht in der [README](README.md).

Alle Befehle gibst du auf dem Server in dem Ordner ein, in dem deine `compose.yaml` liegt.

- [Update](#update)
- [Sicherung und Wiederherstellung](#sicherung-und-wiederherstellung)
- [Passwort vergessen oder Gerät verloren](#passwort-vergessen-oder-gerät-verloren)
- [Kurzbefehle fürs iPhone](#kurzbefehle-fürs-iphone)
- [Konfiguration](#konfiguration)
- [Netzwerk und HTTPS](#netzwerk-und-https)
- [Fehler suchen](#fehler-suchen)

## Update

Gibt es eine neue Version, zeigt die App in den Einstellungen eine Karte mit den Änderungen und den Befehlen.

1. Lies auf der Karte, was vor dem Update zu tun ist
2. Erstelle eine [vollständige Sicherung](#vollständige-sicherung)
3. Kopier die Befehle in einem Block und führe sie aus

Läuft Häusle als App in TrueNAS, nimm stattdessen [Update auf TrueNAS](#update-auf-truenas).

Die Befehle holen die neue `compose.yaml`, laden die neue Version und starten neu. Deine bisherige `compose.yaml` wird dabei ersetzt, eigene Änderungen gehören deshalb in `compose.override.yaml`. Du kannst Versionen überspringen, die Karte sammelt dann die Schritte aller Versionen dazwischen.

Wenn etwas schiefgeht:

- **Eine Zeile zeigt einen Fehler:** Führ alles noch einmal aus. Lässt sich die neue Version nicht laden, bleibt Häusle nach der Sicherung angehalten. Soll erst wieder die alte Version laufen, hol `compose.yaml` aus der Sicherung zurück und starte mit `docker compose up -d`. Das gilt nur, wenn die neue Version noch nie gestartet ist
- **Häusle startet trotzdem nicht:** Warte auf ein korrigiertes Release und spiel es von Hand ein, deine Daten bleiben dabei erhalten. Lief die App zwischendurch schon, mach vorher eine neue Sicherung. Zur alten Version kommst du nur über [Zurück zu einer Sicherung](#zurück-zu-einer-sicherung)

### Update von Hand

Das brauchst du, wenn die Karte fehlt, keine Befehle zeigt oder die App nicht mehr startet.

1. Lies unter [Releases](https://github.com/samuelmente/haeusle/releases) bei jeder Version nach deiner, was vor dem Update zu tun ist
2. Erstelle eine [vollständige Sicherung](#vollständige-sicherung), sie enthält auch deine bisherige `compose.yaml`
3. Setz in der ersten Zeile die neue Version ein und führe alles aus:

   ```sh
   version=0.2.0
   curl -fsSLO "https://raw.githubusercontent.com/samuelmente/haeusle/v$version/compose.yaml" &&
   docker compose pull &&
   docker compose up -d
   ```

### Update auf TrueNAS

Das gilt, wenn du Häusle dort über „Install via YAML“ angelegt hast. TrueNAS verwaltet die YAML dann selbst, die Befehle von der Karte passen nicht.

1. Lies auf der Karte oder unter [Releases](https://github.com/samuelmente/haeusle/releases) bei jeder Version nach deiner, was vor dem Update zu tun ist. Was dort für die `.env` steht, trägst du in der YAML bei beiden Diensten unter `environment` ein
2. Halte die App in TrueNAS an
3. Kopier die ganze YAML der App in eine Datei und sichere deine Daten. Setz bei `data=` den Ordner ein, der in der YAML vor `:/pb/pb_data` steht, und mach erst weiter, wenn der Befehl ohne Fehler durchläuft:

   ```sh
   data='<Pfad zu pb_data>'
   sudo cp -a "${data%/}" "${data%/}-$(date +%F-%H%M%S)"
   ```

   Beides enthält Zugangsdaten. Leg es an einen Ort, an den nur du kommst

4. Bearbeite die App und setz in beiden `image`-Zeilen dieselbe neue Version ein. Mehr änderst du nur, wenn es auf der Karte unter „Vorher von Hand“ oder im Release unter „Vor dem Update“ steht
5. Speicher und starte die App, falls sie nicht von selbst startet

Lässt sich die neue Version nicht laden, setz die alte YAML wieder ein. Ist die neue Version schon einmal gestartet, brauchst du auch die alten Daten. Was seit der Sicherung dazukam, geht dabei verloren:

1. Halte die App an und benenne den jetzigen Ordner `pb_data` um
2. Kopier die Sicherung mit `sudo cp -a` unter dem alten Namen zurück
3. Setz die alte YAML ein und starte die App

Ein `latest` gibt es bei Häusle nicht. So siehst du vor jedem Update, was von Hand zu tun ist.

## Sicherung und Wiederherstellung

Deine Daten liegen im Ordner `pb_data`. Häusle packt sie jede Nacht in ein ZIP nach `pb_data/backups` und behält die letzten sieben. Ob das klappt, siehst du in der App unter Einstellungen, Daten.

Geht der Server kaputt, sind auch diese Sicherungen weg. Kopier deshalb regelmäßig auf ein anderes Gerät, etwa mit restic, rsync oder der Sicherung deines NAS:

- `pb_data/backups`
- `compose.yaml` und `.env`
- `compose.override.yaml`, falls du eine angelegt hast

Hausdaten exportieren in der App ist keine Sicherung, der Export lässt sich nicht wieder einspielen.

### Vollständige Sicherung

Die brauchst du vor jedem Update. Häusle legt beim Update zwar selbst eine Kopie an, sie enthält aber nur die Hauptdatenbank.

1. Aktualisiert bei dir ein Programm die Container automatisch, schalte es solange ab
2. Halte Häusle an und prüf, dass beide Dienste stehen:

   ```sh
   docker compose stop
   docker compose ps -a
   ```

3. Kopier alles in einen neuen Ordner neben diesem. Hast du `pb_data` verschoben, setz bei `data=` den vollen Pfad deines Ordners ein, sonst fehlen deine Daten:

   ```sh
   sudo sh -c '
     set -eu
     umask 077
     data=pb_data
     backup=$(mktemp -d ../haeusle-backup.XXXXXX)
     cp -a "$data/." "$backup/pb_data"
     cp -a compose.yaml .env "$backup/"
     if [ -e compose.override.yaml ]; then cp -a compose.override.yaml "$backup/"; fi
     printf "Sicherung: %s\n" "$backup"
   '
   ```

4. Mach mit dem Update weiter oder starte Häusle wieder mit `docker compose up -d`

Der Ordner enthält Zugangsdaten. Leg ihn an einen Ort, an den nur du kommst.

### Zurück zu einer Sicherung

Was nach der Sicherung dazukam, geht dabei verloren. Starte nie eine ältere Version, ohne auch die passenden Daten zurückzuholen, und ändere nie die Datei `pb_data/build`.

Hast du den Datenordner verschoben, nimm überall statt `pb_data` den Pfad aus deiner `compose.override.yaml`. In der vollständigen Sicherung heißt er immer `pb_data`.

1. Sichere zuerst den jetzigen Stand mit den Schritten 1 bis 3 oben. Lass Häusle angehalten
2. Benenne `pb_data` um und hol die gesicherten Daten zurück:
   - **Aus einer vollständigen Sicherung:** Kopier den Ordner `pb_data` mit `sudo cp -a` zurück
   - **Aus einem ZIP:** Leg einen leeren Ordner `pb_data` an und entpack das ZIP hinein. Die ZIPs vom Server liegen jetzt im umbenannten Ordner unter `backups`
3. Hol auch `compose.yaml` und `.env` aus dieser Zeit zurück, im ZIP sind sie nicht enthalten. Mach dasselbe mit `compose.override.yaml`. Gab es damals keine, entferne die jetzige
4. Starte mit `docker compose up -d`
5. Melde dich an, sieh dir ein paar Einträge an und ändere etwas. Behalte die Sicherung, bis alles passt

### Auf einen neuen Server umziehen

Das brauchst du auch, wenn der alte kaputt ist und du eine Kopie auf einem anderen Gerät hast. Hast du den Datenordner verschoben, nimm überall statt `pb_data` den Pfad aus deiner `compose.override.yaml`. In der vollständigen Sicherung heißt er immer `pb_data`.

1. Installiere Docker, leg einen Ordner an und kopier `compose.yaml`, `.env` und, falls vorhanden, `compose.override.yaml` hinein
2. Hol `pb_data` aus der vollständigen Sicherung oder dem neuesten ZIP zurück, wie oben in Schritt 2
3. Starte mit `docker compose up -d`
4. Entferne den alten Server in der Verwaltung von Tailscale und richte den neuen mit demselben Namen ein, wie in der [README](README.md#2-mit-tailscale-verbinden). So bleibt die Adresse gleich. Mit einer neuen Adresse legst du die App auf jedem Gerät neu auf den Home-Bildschirm und richtest die Kurzbefehle neu ein

## Passwort vergessen oder Gerät verloren

### Passwort vergessen

Ein neues Passwort setzt du in der Verwaltung von PocketBase. Dafür brauchst du ein Admin-Konto, für den normalen Betrieb nicht. Leg es deshalb erst an, wenn du es brauchst, denn das letzte lässt sich nicht mehr löschen.

1. Leg das Admin-Konto an, mit einem langen Passwort nur aus Buchstaben und Ziffern. Lass die einfachen Anführungszeichen stehen:

   ```sh
   docker compose exec -u pocketbase pocketbase /pb/pocketbase superuser upsert '<E-Mail>' '<Passwort>' --dir=/pb/pb_data
   ```

2. Öffne die Adresse deiner App mit `/_/` am Ende in einem privaten Fenster und melde dich an
3. Setz in der Tabelle `users` bei der Person ein neues Passwort

Derselbe Befehl setzt auch ein neues Passwort für das Admin-Konto. Willst du es zusätzlich mit einem Code per Mail schützen, richte dort unter Settings, Mail settings ein Postfach ein. Schalte danach in der Tabelle `_superusers` erst OTP und dann MFA ein.

### Gerät verloren

1. Ändere auf einem anderen Gerät dein Passwort unter Einstellungen, Passwort ändern. Damit sind alle anderen Geräte abgemeldet. Hast du kein anderes Gerät, setz es wie oben in der Verwaltung
2. Entferne unter Einstellungen, Kurzbefehle den Zugang des Geräts. Kurzbefehle haben einen eigenen Schlüssel, das neue Passwort sperrt sie nicht

Das verlorene Gerät zeigt die Anmeldung, sobald die App dort wieder online ist. Was es schon geladen hatte, bleibt in seinem Speicher, davor schützt nur die Sperre des Geräts.

## Kurzbefehle fürs iPhone

Zwei Kurzbefehle legen aus dem Teilen-Menü einen Einkauf an: „Ins Häusle“ aus Safari und „Ins Häusle aus App“ aus einer Shop-App. Richte sie auf jedem Gerät einmal ein:

1. Schalte am iPhone unter Einstellungen, Apps, Kurzbefehle, Erweitert „Skripte ausführen erlauben“ ein
2. Leg in der App unter Einstellungen, Kurzbefehle einen Zugang für das Gerät an. Der Schlüssel steht nur dieses eine Mal da, richte deshalb beide Kurzbefehle gleich danach ein
3. Lade beide Kurzbefehle direkt beim neuen Zugang. Der Knopf öffnet den Kurzbefehl über iCloud in der App Kurzbefehle. Der Import fragt jeweils nach Adresse, Kennung und Schlüssel, alle drei stehen in der App zum Kopieren

Beim ersten Mal auf einer Seite fragt iOS, ob der Kurzbefehl dort Skripte ausführen darf.

## Konfiguration

Deine Einstellungen stehen in der `.env`, jede ist dort kurz erklärt. Nach einer Änderung übernimmt sie `docker compose up -d`. Variablen mit demselben Namen in deiner Shell haben Vorrang, setz dort also keine.

- **`JOBS_PASSWORD` ändern:** Das alte Passwort gilt nach dem Neustart nicht mehr
- **`JOBS_EMAIL` ändern:** Häusle legt ein neues Konto für `jobs` an, das alte bleibt gültig. Lösch es selbst, in der [Verwaltung von PocketBase](#passwort-vergessen) in der Tabelle `services`
- **`UPDATE_CHECK=off`:** `jobs` fragt nicht mehr einmal am Tag bei GitHub nach einer neuen Version

Willst du an der `compose.yaml` etwas anpassen, schreib es in eine eigene Datei `compose.override.yaml`. Ein Update ersetzt nämlich die `compose.yaml`. Verschiebst du `pb_data`, ändere beide Einträge, den bei `pocketbase` und den Ordner `backups` bei `jobs`.

`pb_data` muss auf einer lokalen Festplatte des Servers liegen. Häusle setzt dort beim Start die Rechte der Dateien. Meldet es dabei einen Fehler, prüf, ob das Dateisystem das erlaubt. Netzlaufwerke und Docker ohne root sind nicht getestet.

Die Zeitzone ist fest auf Europe/Berlin eingestellt.

## Netzwerk und HTTPS

Dieser Abschnitt ist nur wichtig, wenn du statt Tailscale einen eigenen Reverse Proxy nutzt, etwa Caddy, Traefik oder nginx. Er nimmt Anfragen über HTTPS an und gibt sie an Häusle weiter.

**So erreicht er Häusle:**

- **Der Proxy läuft direkt auf dem Server oder im Host-Netz von Docker:** Das Ziel ist `http://127.0.0.1:8090`, an der `.env` änderst du nichts
- **Der Proxy läuft in einem eigenen Container:** Das Ziel ist `http://pocketbase:8090`. Beide brauchen dafür ein gemeinsames Docker-Netz. Heißt es `proxy`, schreib in die `compose.override.yaml`:

  ```yaml
  services:
    pocketbase:
      networks: [default, proxy]
  networks:
    proxy:
      external: true
  ```

  Lass `default` stehen, sonst erreicht `jobs` die Datenbank nicht mehr. In dieses Netz gehören nur Container, denen du vertraust

- **Der Proxy läuft auf einem anderen Rechner:** Setz in der `.env` bei `PB_BIND` die Adresse des Servers im Heimnetz ein, sie ist dann auch das Ziel, mit Port 8090. Dieser Weg ist unverschlüsselt, und jedes Gerät im Heimnetz kann den Port erreichen, solange du ihn nicht auf den Proxy beschränkst. Eine Firewall wie `ufw` greift bei Ports von Docker meist nicht

**Darauf musst du achten:** Häusle bremst zu viele Anfragen von einer Adresse, etwa beim Raten von Passwörtern. Die Adresse liest es aus dem Header `X-Forwarded-For`. Den muss dein Proxy selbst setzen und verwerfen, was ein Gerät darin mitschickt. Wer Port 8090 direkt erreicht, kann den Header fälschen und die Bremse umgehen.

Prüf deshalb, bevor du Häusle freigibst:

1. Die App öffnet sich über HTTPS
2. Port 8090 ist außer für den Proxy von keinem Gerät aus erreichbar, auch nicht über IPv6
3. Der Proxy übernimmt kein `X-Forwarded-For` vom Gerät

Ist Häusle aus dem Internet erreichbar, sperr am Proxy die Verwaltung unter `/_/`. Ein Admin-Konto braucht trotzdem ein langes Passwort, denn die Schnittstelle dahinter bleibt offen. Alles unter `/api/` muss erreichbar bleiben, sonst gehen App und Kurzbefehle nicht.

## Fehler suchen

Die letzten Zeilen aus dem Protokoll beider Dienste zeigt:

```sh
docker compose logs --tail 100 pocketbase jobs
```

Kommst du nicht weiter, schreib ein [Issue](https://github.com/samuelmente/haeusle/issues). Entferne vorher Adressen, Namen und Zugangsdaten aus dem Protokoll.
