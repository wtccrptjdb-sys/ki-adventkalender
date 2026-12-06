# KI-Adventkalender · BORG Linz

Ein Adventkalender für den Informatikunterricht (9. Schulstufe):
24 Türchen von „Was ist KI?“ über Prompten bis zur sinnvollen KI-Nutzung beim Lernen.
Das Schulgebäude hat 22 Fenster und 2 Eingänge mit den Spezial-Türchen 6 (Nikolaus-Spiel) und 24 (Escape-Room).

## Auf GitHub Pages veröffentlichen
1. Auf github.com ein neues Repository anlegen (z. B. `ki-adventkalender`), öffentlich.
2. „uploading an existing file“ → alle Dateien aus diesem Ordner hineinziehen → „Commit changes“.
3. Settings → Pages → Source: „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save.
4. Nach 1–2 Minuten ist der Kalender unter `https://DEIN-NAME.github.io/ki-adventkalender/` erreichbar.

## Anpassen
- **config.js**: Jahr, Abgabefrist, Forms-Links (pro Türchen einen Link eintragen).
- **inhalte.js**: Texte und Aufgaben der Türchen.
- **logo.png**: Schullogo in diesen Ordner legen, es erscheint dann oben links.

## Testen
- `?vorschau` an die Adresse hängen: alle Türchen sind offen.
- `?datum=2026-12-10` an die Adresse hängen: so tun, als wäre dieser Tag.

## Datenschutz
Die Seite sammelt keine Daten. Welche Türchen angeschaut wurden und die Eingaben im Escape-Room
bleiben nur im Browser (localStorage). Die Codewörter stehen nur als Prüfsummen in `codes.js`.
Quizfragen und Namen laufen ausschließlich über Microsoft Forms im Schulkonto.

## Lizenz

Der Programmcode in `app.js`, `config.js`, `codes.js`, `index.html` und `style.css` ist unter CC0 1.0 Universal freigegeben. [Lizenztext](LICENSE)

Für Texte und Aufgaben, einschließlich der Texte in diesen Dateien, sowie Bilder, Gestaltung und Schullogo gelten die Nutzungsbedingungen des Kalenders. [Impressum](impressum.html#urheberrecht)
