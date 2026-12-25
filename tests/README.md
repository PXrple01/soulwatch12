# Tests der Watchlist

Browser-Tests mit [Playwright](https://playwright.dev). Sie starten die echte App (`index.html` + `katalog.js`) auf einem
eigenen kleinen Server, erzeugen Testdaten und prüfen die wichtigsten Abläufe. Keine echten Daten, keine Cloud:
fremde Bilder werden durch Platzhalter ersetzt, TMDB und Supabase werden nachgebildet (`lib.js`).

```bash
cd tests
npm ci                                  # einmalig
npx playwright install chromium         # einmalig, falls noch kein Browser da ist
node run.js                             # alle Tests (~8 Min.)
node run.js 03 07                       # nur bestimmte Dateien
```

Bei jedem Push laufen sie automatisch auf GitHub (`.github/workflows/tests.yml`, Reiter „Actions“).

| Datei | prüft |
|---|---|
| `01-start` | Katalog, Startseite, Haken → Bewerten → Abschluss |
| `02-ueberlauf` | kein seitliches Scrollen, alle Designs, 340/390 px |
| `03-filmabend` | Zurück in die Watchlist, Filmabend bis „Heute Abend“, „Auf drei!“ (ein Handy) |
| `04-auf-drei-zwei-handys` | verdeckt bewerten, „Du bist dran“, aufdecken |
| `05-filmabend-auswahl` | Quelle, Knopf mit Titel, Würfeln, × nach dem Aufdecken |
| `06-zurueck-tausch` | volle Liste: Tausch, Rückgängig, freier Platz |
| `07-verlauf-einladung` | ⋯-Menü, Reaktionen, Einladung über zwei Geräte, .ics, Demnächst, Blatt wegziehen |
| `08-haptik` | Vibration bzw. iPhone-Schalter-Trick, Schalter im Menü |
| `09-kontrast` | WCAG-AA-Kontrast und Überlauf der neueren Texte in allen Designs |
| `10-abgleich` | Cloud-Abgleich führt gleichzeitige Änderungen zweier Geräte zusammen |
| `11-phase4` | „Passt zu euch beiden“, Tipp-Spiel, Abspann, Kennt-Kachel, „Wo läuft's?“ |
| `12-tipp-spiel-zwei-handys` | Tipp-Spiel über zwei Geräte, keine doppelten Punkte |
| `13-rundgang` | erster Start, Kiste, alle Extras, Rewind, Swipen, alle Designs/Bereiche/Reiter |
| `14-abos-besetzung` | Eure Abos, Jetzt im Abo, Regie & Besetzung, „Mehr mit …“ |
| `15-videothek` | Videothek: flache Regalwand (Regale, Hülle nehmen, Aktionen, Suche, Filter, Pfeiltasten), 3D mit Software-WebGL (Theke mit Deko, Suche mit Kameraflug, Kassette einlegen, Filter, Gang-Übersicht, Tastatur, Begehen; v3: Schatten/Leuchten, Ansicht-Menü mit Tag/Nacht/VHS/Sparsam, Popcorn, Ventilatoren, abgegriffene Hüllen) |
| `16-widget-link` | Bewerten per Link vom Marvel-Widget (`?bewerten=…&titel=…&punkte=…`): ID, Titel-Suche, unbekannter Film, ungültige Punkte, erst nach Personenwahl |
| `17-watchgoat` | WatchGoat (`watchgoat.html`): Soul-Watch-Stand vom Gerät und aus der Cloud (nur gelesen), Sets A/B/C, freie Kombination, ★ Regiewahl, alle 30 Modelle mit Software-WebGL, Hover/Klick/Escape/Pfeiltasten, Touch (erst enthüllen, dann springen), reduzierte Bewegung, Textvorschau ohne WebGL, 320/390/820/1440 px ohne seitliches Scrollen, localStorage bleibt unverändert |
| `18-abendkurs` | Abendkurs (`abendkurs.html`): alle 80 Fassungen und 3000 zufällig überspielte rechnen wie echtes JavaScript, richtig/falsch/gar nicht tippen, Motte, Überspielen, Endlosschleife, alle 20 Abende am Stück, Fortschritt nach dem Neuladen |
| `19-abendkurs-geraete` | Abendkurs auf Geräten: Tastatur, Handy, Codezeilen bei 320/360 px, sieben Breiten ohne seitliches Scrollen, niedrige Fenster (Frage und Antworten sofort sichtbar, Untertitel verdecken keinen Code), neue Fassung bei offener Seite, reduzierte Bewegung, ohne WebGL, keine fremden Anfragen |

`abendkurs-helfer.js` enthält die gemeinsamen Handgriffe für 18 und 19 und wird nicht selbst gestartet.

Neue Tests: Datei `NN-name.test.js` anlegen und `L.run('Name', async (browser, t) => { … t.ok(bedingung, 'Text', info) … })`
verwenden. Seitenfehler werden über `t.watch(page)` automatisch zu einer fehlgeschlagenen Prüfung.
Auf langsamen Rechnern alle Wartezeiten strecken: `TEST_SLOW=2 node run.js`.
