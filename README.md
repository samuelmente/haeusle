<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-dark.svg">
    <img src="images/logo.svg" width="180" alt="Häusle">
  </picture>
</h1>

> **Häusle**, das (schwäbisch): kleines Haus. Gemeint ist meist das eigene, egal wie groß es ist.

Häusle ist eine App für alles, was rund ums eigene Haus ansteht: Todos, Projekte, Müllabfuhr, laufende Kosten und mehr. Du nutzt sie allein oder zusammen mit den anderen in deinem Haus.

Häusle läuft auf deinem eigenen Server, deine Daten bleiben bei dir.

<p>
  <img src="screenshots/overview.png" width="32%" alt="Übersicht mit Müllabfuhr, Lieferungen und den wichtigsten Todos">
  <img src="screenshots/todos.png" width="32%" alt="Liste der Todos mit Datum, Priorität und Person">
  <img src="screenshots/project.png" width="32%" alt="Projekt Dachboden dämmen mit Kosten und Todos">
</p>

## Wie Häusle entstanden ist

Nach dem Umzug in unser Haus gab es plötzlich überall kleine Baustellen und Projekte. Wir wollten einen Überblick bekommen und sehen, was ansteht. Die Apps, die es dafür schon gab, haben für uns nicht so gut funktioniert. Vor allem haben sie nicht so viel Spaß gemacht, wie wir es gern gehabt hätten.

Also habe ich beschlossen, selbst eine App zu erstellen. Aus der ersten Idee ist seitdem immer mehr geworden.

Häusle ist noch jung. Wir nutzen es jeden Tag, bis Version 1.0 kann sich aber einiges ändern.

## Was Häusle aktuell kann

- **Todos:** Mit Datum, Priorität und Person. Nimmst du dir etwas für heute vor, klebt ein „Heute dran“ daran, und die anderen sehen, dass du dran bist
- **Projekte:** Vom ersten „Man müsste mal“ bis zum Abschluss, mit Todos, Einkäufen und Kosten
- **Einkäufe:** Alles, was du fürs Haus besorgen oder bestellen willst, bis das Paket da ist
- **Müllabfuhr:** Du lädst die Kalenderdatei deiner Stadt, Häusle erinnert dich am Vorabend
- **Wiederkehrendes:** Heizung warten, Filter wechseln, Dachrinne reinigen. Ist es so weit, wird ein Todo daraus
- **Fixkosten:** Was das Haus im Monat kostet, und eine Erinnerung, bevor eine Kündigungsfrist abläuft
- **Tagesbrief:** Was die anderen erledigt haben, mit einem Danke zum Zurückschicken

Was du nicht brauchst, schaltest du ab. Die Oberfläche gibt es aktuell nur auf Deutsch.

Was noch kommt, steht in der [Roadmap](ROADMAP.md), was neu ist, im [Changelog](CHANGELOG.md).

## So funktioniert Häusle

Auf deinem Server laufen zwei Programme in Docker:

- **`pocketbase`** ist das Herz. Es zeigt dir die App, speichert deine Daten und prüft, wer sich anmeldet. Dahinter steckt [PocketBase](https://pocketbase.io), eine Datenbank mit eingebautem Webserver. Die App selbst ist mit React und TypeScript gebaut
- **`jobs`** ist der Helfer im Hintergrund. Es verschickt Mitteilungen, macht aus Wiederkehrendem rechtzeitig Todos und holt zu einem Einkaufslink Name und Preis

Eine App aus dem App-Store brauchst du nicht. Du öffnest Häusle im Browser und legst es auf den Home-Bildschirm, danach fühlt es sich an wie jede andere App.

Damit dein Handy den Server erreicht, zu Hause und unterwegs, brauchst du Tailscale oder einen eigenen Reverse Proxy. Diese Anleitung nutzt [Tailscale](https://tailscale.com). Es verbindet deine Geräte zu einem privaten Netz, aus dem offenen Internet ist Häusle nicht erreichbar.

## Einrichten

Nimm dir etwa eine Stunde Zeit. Du brauchst:

- Einen Linux-Server, der immer läuft, etwa einen kleinen Rechner zu Hause
- Docker mit Docker Compose. Fehlt es noch, folge der [Anleitung von Docker](https://docs.docker.com/engine/install/) für dein Linux
- Ein kostenloses Konto bei Tailscale, außer du nutzt einen eigenen Reverse Proxy
- Ein iPhone oder iPad ab iOS 27, oder ein anderes Gerät mit aktuellem Chrome, Firefox oder Safari

Die Befehle gibst du auf dem Server ein. Meldet Docker fehlende Rechte, wechsle vorher mit `sudo -i` zum Administrator.

### 1. Häusle starten

Leg einen Ordner an und lade die beiden Dateien, die Häusle braucht. `compose.yaml` sagt Docker, was es starten soll, `.env` enthält deine Einstellungen. Setz in der ersten Zeile die neueste Version von der Seite [Releases](https://github.com/samuelmente/haeusle/releases) ein:

```sh
version=0.1.2
mkdir haeusle && cd haeusle
curl -fsSLO "https://raw.githubusercontent.com/samuelmente/haeusle/v$version/compose.yaml"
curl -fsSL -o .env "https://raw.githubusercontent.com/samuelmente/haeusle/v$version/.env.example"
chmod 600 .env
```

`jobs` meldet sich mit einem eigenen Passwort an. Dieser Befehl erzeugt eins und trägt es ein, merken musst du es dir nicht:

```sh
sed -i "s/^JOBS_PASSWORD=$/JOBS_PASSWORD=$(openssl rand -hex 32)/" .env
```

Jetzt starten:

```sh
docker compose up -d
```

Ob alles läuft, siehst du nach etwa einer Minute. Steht im Protokoll `jobs: running`, ist Häusle bereit:

```sh
docker compose logs jobs
```

### 2. Mit Tailscale verbinden

Nach dem Start ist Häusle nur auf dem Server selbst erreichbar. Damit dein Handy es öffnen kann, braucht es eine Adresse mit HTTPS, auch zu Hause. Diese Anleitung nutzt dafür Tailscale. Wenn du lieber einen eigenen Reverse Proxy nutzt, lies [Netzwerk und HTTPS](BETRIEB.md#netzwerk-und-https) und mach danach mit Schritt 3 weiter.

1. Installiere Tailscale auf dem Server und auf deinem Handy und melde beide mit demselben Konto an
2. Schalte in der [Verwaltung von Tailscale](https://login.tailscale.com/admin/dns) unter DNS „HTTPS Certificates“ ein. Ohne HTTPS gibt es keine Mitteilungen. Der Name deines Servers steht danach in einem öffentlichen Verzeichnis. Verrät er etwas über dich, ändere ihn vorher
3. Gib Häusle auf dem Server frei:

   ```sh
   sudo tailscale serve --bg 8090
   tailscale serve status
   ```

   Der zweite Befehl zeigt die Adresse deiner App, etwa `https://server.tail1234.ts.net`

4. Öffne in der Verwaltung unter Machines das Menü deines Servers und wähle „Disable key expiry“. Sonst meldet Tailscale ihn nach einigen Monaten ab, und Häusle ist nicht mehr erreichbar

### 3. Dein Konto anlegen

Öffne die Adresse im Browser. Häusle fragt nach deinem Namen, E-Mail und Passwort und führt dich danach durch Bereiche, weitere Personen, Räume und Kategorien.

Mach das am besten gleich. Nach 30 Minuten verlangt Häusle einen Code, damit niemand anderes schneller ist als du. Dieser Befehl zeigt dir den Pfad mit dem Code, den hängst du an deine Adresse an. Stehen dort mehrere, gilt der unterste:

```sh
docker compose logs pocketbase | grep einrichtung
```

### 4. Aufs Handy holen

Öffne die Adresse auf dem iPhone in Safari und wähle über Teilen „Zum Home-Bildschirm“. Starte Häusle ab dann von dort, nur so kommen Mitteilungen an.

Auf Android öffnest du die Adresse in Chrome, tippst neben der Adressleiste auf das Menü und wählst „Installieren“. Je nach Version steht der Punkt unter „Zum Startbildschirm hinzufügen“.

Beim ersten Öffnen zeigt dir die App, was auf diesem Gerät noch fehlt.

Wohnst du nicht allein und nutzt Tailscale, brauchen es auch die anderen auf ihren Geräten. Lade sie in der Verwaltung von Tailscale unter Users ein. Danach öffnen sie dieselbe Adresse und melden sich mit der E-Mail und dem Passwort an, die du ihnen in Häusle unter Einstellungen, Personen gegeben hast. Dann kann es losgehen.

## Im Alltag

**Updates:** Gibt es eine neue Version, siehst du in den Einstellungen, was sich ändert, und bekommst die Befehle zum Kopieren. Mach vorher eine vollständige Sicherung. Zeigt die App keine Befehle, hilft [Update von Hand](BETRIEB.md#update-von-hand).

**Sicherung:** Häusle sichert deine Daten jede Nacht und behält die letzten sieben Sicherungen. Sie liegen aber auf demselben Server. Kopier sie deshalb regelmäßig auf ein anderes Gerät. Was du kopieren musst und wie du alles zurückholst, steht unter [Sicherung und Wiederherstellung](BETRIEB.md#sicherung-und-wiederherstellung).

**Einkäufe vom iPhone:** Mit zwei Kurzbefehlen schickst du einen Artikel aus Safari oder einer Shop-App direkt auf die Einkaufsliste. Du richtest sie in der App unter Einstellungen, Kurzbefehle ein, Schritt für Schritt steht es unter [Kurzbefehle](BETRIEB.md#kurzbefehle-fürs-iphone).

Alles Weitere, etwa ein vergessenes Passwort oder ein verlorenes Handy, steht in [BETRIEB.md](BETRIEB.md).

## Hilfe und Mitmachen

Etwas klemmt, oder du hast eine Idee? Schreib ein [Issue](https://github.com/samuelmente/haeusle/issues), denn private Nachrichten beantworte ich nicht. Bei einem Fehler kopierst du unter Einstellungen, Daten mit „Für ein Issue kopieren“ Version und Zustand, darin steht nichts Persönliches. Issues kann jeder lesen, also schreib keine Passwörter oder Adressen hinein.

Wie du am Code arbeitest, steht in [ENTWICKLUNG.md](ENTWICKLUNG.md).

## Lizenz

Häusle steht unter der [GNU Affero General Public License, Version 3](LICENSE), auch Figuren, Bilder und Icons. Du darfst es nutzen, ändern und weitergeben. Betreibst du eine geänderte Fassung für andere, musst du ihnen den Quellcode dazu anbieten. Die Lizenzen der enthaltenen Pakete stehen in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
