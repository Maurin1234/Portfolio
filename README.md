# Maurin Tomaschett – Portfolio

Persönliche Portfolio-Webseite, entstanden im Modul **Interaktive Medien 5 (Ateliersemester, HS26)** an der FH Graubünden, Multimedia Production.

**Live:** https://www.maurintomaschett.ch
**Repository:** https://github.com/Maurin1234/Portfolio

![Startseite](docs/screenshots/startseite.png)

---

## Kurzbeschreibung

Eine One-Page-Scroll-Webseite mit eigenen Unterseiten für jedes Projekt. Sie zeigt meine Arbeiten aus Video, Fotografie, Satire und Illustration. Die Seite ist bewusst ohne Framework gebaut: reines HTML, CSS und JavaScript.

Das Konzept: schwarzer Hintergrund, weisse Schrift und Rot (`#ff2b2b`) als einzige Akzentfarbe. Die Inhalte (Bilder, Filme, Illustrationen) sollen wirken. Die Interaktionen sollen die Seite verspielt machen, ohne von den Arbeiten abzulenken.

### Fragestellung

Wie kann ein Portfolio die eigene gestalterische Handschrift zeigen, und zwar nicht nur über die gezeigten Arbeiten, sondern auch über die Interaktion mit der Seite selbst?

### Aufbau

| Bereich | Inhalt |
| --- | --- |
| **Start (Hero)** | Grosser Name (Vorname nur als Outline, Nachname gefüllt) mit freigestelltem Porträt |
| **Über mich** | Werdegang als Zeitstrahl (Gärtner 2015 · Zeichner 2020 · Multimedia Production 2024) |
| **Arbeiten** | 14 Projekte mit Filter nach Kategorie und «Überraschung»-Button |
| **Kontakt** | E-Mail, Instagram, LinkedIn |
| **Projektseiten** | Je Projekt eine eigene Seite in [`projekte/`](projekte/) |
| **Rechtliches** | [Impressum](impressum.html) und [Datenschutz](datenschutz.html) nach Schweizer Recht (DSG) |

---

## Interaktionen und Features

**Startseite**
- **Fokuswechsel beim Namen:** Fährt man mit der Maus über den Namen, wächst er leicht und kommt in den Vordergrund. Das Porträt wird dabei unscharf und dunkler, wie eine Schärfeverlagerung beim Film.
- **Rote Punkte und Kleckswellen:** Im schwarzen Bereich rund um das Porträt erscheinen alle 4 Sekunden rote Punkte und bleiben 2 Sekunden. Ein Klick auf einen Punkt löst unregelmässige, klecksartige Wellen aus, die sich wie bei einem Regentropfen vom Punkt aus bis an den Bildschirmrand ausbreiten. Die Punkte erscheinen nur auf schwarzer Fläche. Dafür wird der Alphakanal des Porträt-PNGs über ein Canvas ausgelesen.

**Ganze Seite**
- **Eigener Cursor:** Ein Punkt mit einem nachziehenden Ring. Über Links wird er grösser, über Projektkarten wird er zu einem roten Kreis mit Beschriftung («Ansehen», «Bald»). Über eingebetteten Videos wird er ausgeblendet.
- **Seitenübergänge:** Beim Öffnen eines Projekts dehnt sich ein Kreis aus, bei *Katerzmorga* in der Projektfarbe Orange.
- **Scroll-Reveal und aktive Navigation:** Beides läuft über `IntersectionObserver`.

**Arbeiten**
- **Filter:** Ein Projekt kann mehreren Kategorien angehören, zum Beispiel Island unter Fotografie und Video.
- **Überraschung:** Der Button öffnet ein zufälliges Projekt. Beim Hover zeigt er ein kleines rotes Feuerwerk.

**Projektseiten**
- **RAW-Vergleich** (*Bildserie Strahlen*): Beim Hover oder Antippen erscheint das unbearbeitete RAW.
- **Durchklick-Viewer** (*Storyboard*, *Gestaltgesetze*): Bilder animiert vor- und zurückblättern, mit Tastatur, Klick oder Wischen.
- **Plakat-Fächer** (*Rooted*): Drei überlappende Plakate. Ein Klick holt ein Plakat in die Mitte.
- **Bildreihen:** Mehrere Bilder pro Zeile, oben und unten bündig, egal welches Seitenverhältnis.
- **Videos:** YouTube über `youtube-nocookie.com`. Instagram-Reels zuerst als Vorschaubild, der Player lädt erst nach dem Klick in einem Popup.
- **«Coming soon»** (*Papa*): animierter Schriftzug beim Hover.

**Weiteres**
- **Responsive:** Mobile Navigation. Auf Touch-Geräten ersetzt Antippen den Hover.
- **Barrierearmut:** `prefers-reduced-motion` schaltet die Animationen ab. Die Seite ist mit der Tastatur bedienbar, Bilder haben Alt-Texte.

### Screenshots

| Über mich | Arbeiten |
| --- | --- |
| ![Über mich](docs/screenshots/ueber-mich.png) | ![Arbeiten mit Filter](docs/screenshots/arbeiten.png) |
| **Projektseite Bildserie Strahlen** | **Projektseite Katerzmorga (eigene Farbe)** |
| ![Bildserie Strahlen](docs/screenshots/projekt-strahlen.png) | ![Katerzmorga](docs/screenshots/projekt-katerzmorga.png) |

---

## Technologien

| Technologie | Einsatz |
| --- | --- |
| HTML5 | Semantische Struktur, eine Datei pro Seite |
| CSS3 | Custom Properties, Grid und Flexbox, `clip-path`, `aspect-ratio`, `color-mix()`, `backdrop-filter`, Keyframe-Animationen |
| JavaScript (Vanilla, ES6) | Alle Interaktionen, keine Bibliotheken |
| Web Animations API | Kleckswellen, Feuerwerk |
| Canvas API | Alphakanal des Porträts auslesen |
| IntersectionObserver API | Reveal, aktive Navigation |
| YouTube- und Instagram-Embeds | Videos direkt auf der Seite abspielen |
| Google Fonts | *Archivo* (Titel) und *Inter* (Text) |
| Vercel | Hosting mit eigener Domain, automatisches Deployment bei jedem Push |

---

## Projektstruktur

```
Portfolio/
├── index.html              # One-Pager: Start, Über mich, Arbeiten, Kontakt
├── impressum.html
├── datenschutz.html
├── favicon.svg
├── apple-touch-icon.png
├── css/
│   └── style.css           # Alle Styles, nach Bereichen gegliedert
├── js/
│   └── main.js             # Alle Interaktionen, je Feature eine init-Funktion
├── projekte/               # Eine HTML-Seite pro Projekt (14)
├── assets/
│   └── img/
│       ├── portrait.png    # Freigestelltes Porträt (transparent)
│       └── projekte/       # Bilder je Projekt in eigenem Ordner
└── docs/
    └── screenshots/        # Screenshots für dieses README
```

### Architektur von `main.js`

Jedes Feature ist eine eigene Funktion, die beim Laden (`DOMContentLoaded`) aufgerufen wird. Findet eine Funktion ihre Elemente auf der aktuellen Seite nicht, bricht sie still ab. So können alle Seiten dieselbe JS-Datei laden.

```
initStartAtTop · initCursor · initHeroDots · initNameHover · initMobileNav
initActiveNav · initFilter · initSurprise · initSeries · initPageTransition
initStoryboard · initFan · initReels · initReveal · setYear
```

Einstellungen wie der Takt der Punkte oder die Anzahl Wellen stehen gesammelt im Objekt `DOTS` oben in der Datei.

### Neues Projekt hinzufügen

1. Eine bestehende Seite in `projekte/` kopieren und Titel, Text und Bilder anpassen.
2. Die Bilder in `assets/img/projekte/<projektname>/` ablegen.
3. In `index.html` im Bereich `#arbeiten` eine neue Karte `<a class="work" data-category="…">` einfügen. Mehrere Kategorien werden mit Leerzeichen getrennt.

---

## Setup

Die Seite braucht keinen Build-Schritt und keine Abhängigkeiten.

**Lokal starten**

```bash
git clone https://github.com/Maurin1234/Portfolio.git
cd Portfolio
python3 -m http.server 8000
```

Danach im Browser `http://localhost:8000` öffnen.

> Ein lokaler Server ist empfohlen. Öffnet man `index.html` direkt per Doppelklick (`file://`), funktionieren die YouTube- und Instagram-Embeds und das Auslesen des Porträts nicht zuverlässig. Für das Porträt gibt es eine Ersatzform.

**Veröffentlichen (Vercel)**

Das Repository ist mit [Vercel](https://vercel.com/) verbunden und unter der eigenen Domain [maurintomaschett.ch](https://www.maurintomaschett.ch) erreichbar. Da es keinen Build-Schritt gibt, liefert Vercel die Dateien direkt aus. Jeder Push auf `main` aktualisiert die Live-Seite automatisch.

---

## Learnings

- **Ohne Framework geht viel.** Cursor, Seitenübergänge, Filter und Viewer liessen sich mit wenigen Zeilen Vanilla-JS umsetzen. Eine Bibliothek war nie nötig, und ich verstehe jede Zeile der Seite.
- **Gute Struktur zahlt sich aus.** Mit einer `init`-Funktion pro Feature und CSS-Variablen für Farben und Abstände ging jedes neue Projekt schnell. Das zeigt zum Beispiel die Katerzmorga-Seite mit eigenem Farbschema.
- **Animationen brauchen Feintuning.** Bei Effekten wie dem Fokuswechsel oder den Kleckswellen machen kleine Werte (Dauer, Easing, Skalierung) den Unterschied zwischen «billig» und «stimmig».
- **Nicht jede Idee funktioniert.** Eine Scroll-Animation, bei der der Name hinter dem Porträt verschwindet, habe ich gebaut und wieder verworfen. Sie hat sich nicht gut angefühlt, und eine ruhige Startseite passt besser.
- **Hover gibt es auf dem Handy nicht.** Jede Hover-Interaktion (RAW-Vergleich, Coming soon, Fächer) braucht eine Alternative für Touch.
- **Rechtliches gehört dazu.** Durch eingebettete Inhalte (YouTube, Instagram, Google Fonts) fliessen Daten an Dritte. Das muss in der Datenschutzerklärung stehen.

## Schwierigkeiten

- **Die Wellen liefen schief.** Die Kleckswellen wanderten anfangs nach rechts unten, statt sich vom Punkt aus auszubreiten. Grund: Beim Animieren der Grösse wurde die Zentrierung über `translate(-50%)` nicht zuverlässig angewendet. Gelöst habe ich es, indem `left`, `top`, `width` und `height` zusammen animiert werden, sodass der Mittelpunkt fix bleibt.
- **Punkte erschienen auf dem Gesicht.** Die Punkte sollen nur im Schwarzen erscheinen. Gelöst über das Auslesen der Transparenz des Porträts mit einem Canvas. Lokal über `file://` blockiert der Browser das, deshalb gibt es eine Ersatz-Silhouette.
- **Instagram-Reels sahen schlecht aus.** Die offiziellen Embeds hatten unterschiedliche Zuschnitte und weisse Ränder. Eigene MP4-Dateien waren keine Option. Lösung: eigene Vorschaubilder im Hochformat, das Instagram-Embed lädt erst im Popup.
- **Der Cursor blieb im Video hängen.** Über einem iframe bekommt die Seite keine Mausereignisse mehr, der Cursor blieb am Rand des Videos stehen. Jetzt wird er beim Betreten eines iframes ausgeblendet und erscheint wieder, sobald sich die Maus ausserhalb bewegt.
- **Nach dem Neuladen sprang die Seite.** Der Browser stellte beim Aktualisieren die alte Scrollposition wieder her. Mit `history.scrollRestoration = 'manual'` startet die Seite beim Neuladen oben. Links von Projektseiten auf `#arbeiten` funktionieren trotzdem.
- **Bildraster waren unten nicht bündig.** Das Masonry-Layout endete unten unregelmässig. Ersetzt durch Bildreihen, bei denen jedes Bild über `flex-grow` und `aspect-ratio` so breit wird, dass alle Bilder einer Reihe gleich hoch sind.

---

## Ressourcen

- [MDN Web Docs](https://developer.mozilla.org/): HTML, CSS, Web Animations API, IntersectionObserver, Canvas
- [CSS-Tricks](https://css-tricks.com/): Flexbox- und Grid-Referenz
- [Google Fonts](https://fonts.google.com/): Archivo und Inter
- [YouTube Embed-Parameter](https://developers.google.com/youtube/player_parameters)
- [Vercel Dokumentation](https://vercel.com/docs)
- **AI-Coding:** Beim Programmieren habe ich [Claude Code](https://claude.com/claude-code) als Assistenten eingesetzt. Konzept, Gestaltung, Texte, Fotos, Filme und Illustrationen stammen von mir. Die Umsetzung habe ich Schritt für Schritt gesteuert, getestet und angepasst.

Alle gezeigten Bilder, Videos und Illustrationen sind eigene Arbeiten oder Arbeiten, an denen ich beteiligt war. Sie sind urheberrechtlich geschützt (siehe [Impressum](impressum.html)).

---

© 2026 Maurin Tomaschett
