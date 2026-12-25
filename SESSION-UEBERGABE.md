# Übergabe für eine neue Session – Josefines ♥ Johanns Watchlist

Stand: 25.12.2026. Live auf `main` ist alles bis zur zweiten Seite WatchGoat (19.12.2026, https://pxrple01.github.io/soulwatch12/watchgoat.html). Neu auf dem Branch `claude/busy-ritchie-38rhew`, **noch nicht freigegeben**: die dritte Seite `abendkurs.html`. Ausführliche Feature-Doku: `uebergabe.md` (immer zuerst lesen, dort steht jedes Update mit Details).

## 1. Was das Projekt ist
- Private PWA-Watchlist für zwei Personen (Josefine = `jos`, Johann = `joh`, gemeinsam = `both`), Sprache Deutsch.
- **Zwei Dateien:** `index.html` (~0,95 MB, Vanilla JS/CSS, die ganze App) und `katalog.js` (~5,4 MB, Katalog-Daten `ANIME2`, `AMETA`, `FILMS`, `SERIES`, `RT`; seit Phase 4, vorher stand alles in `index.html`). `watchlist.html` ist eine identische Kopie von `index.html` (`cp index.html watchlist.html` nach jeder Änderung) und lädt dasselbe `katalog.js`.
- Bereiche: Animes, Filme, Serien. Katalog: 4.697 aktive Filme, 2.835 Serien, 2.550 Animes (Arrays `FILMS`, `SERIES`, `ANIME2` + ältere Anime-Blöcke `BASE`/`CAND`/`BULK`).

## 2. Repo, Branches, Hosting
- Repo: `PXrple01/soulwatch12` (öffentlich – muss für kostenloses GitHub Pages öffentlich bleiben).
- Arbeits-Branch dieser Session: `claude/epic-pasteur-wmnkni` (vorher `claude/relaxed-thompson-jsh0v5`). Auf `main` kommt eine Änderung erst, wenn der Nutzer sie freigegeben hat (bei größeren Umbauten zuerst eine Vorschau-Seite als Artifact zeigen); dann `git push origin <branch>:main`.
- **Live: GitHub Pages** https://pxrple01.github.io/soulwatch12/ – jeder Push auf `main` ist nach 1–2 Min. online (Prüfen: `curl` auf die Seite, z. B. nach einem neuen String oder `jj-watchlist-vNN` in `sw.js`).
- Netlify (soulwatch.netlify.app) ist **tot** (kostenloses Kontingent aufgebraucht, „Usage exceeded“). Der Nutzer sollte dort Builds stoppen/Seite löschen – das kann Claude nicht.
- Dateien im Repo: `index.html`, `watchlist.html`, `sw.js` (Cache **`jj-watchlist-v48`**; bei Releases hochzählen), `katalog.js`, `manifest.webmanifest`, `icon-180/192/512.png`, `.nojekyll`, `uebergabe.md`, `supabase-setup.sql`, `SESSION-UEBERGABE.md`, `tests/` (Browser-Tests) und `.github/workflows/tests.yml` (GitHub-Prüfung bei jedem Push), `vendor/three-vt.js` (gekürztes three.js für die Videothek), `assets/*.glb` (Meshy-Modelle: VHS-Hülle, Kassette, Röhrenfernseher, Popcorn-Maschine). Dazu die zweite Seite `watchgoat.html` mit Ordner `watchgoat/` und `werkzeug/watchgoat-folgen.js` (siehe `uebergabe.md`, Abschnitt WatchGoat) sowie die dritte Seite `abendkurs.html` mit Ordner `abendkurs/` und `werkzeug/abendkurs/` (Abschnitt Abendkurs).
- Commit-Nachrichten auf Deutsch, enden mit den Attribution-Zeilen aus dem System-Hinweis. Keine Modellnamen in Commits/Code.

## 3. Cloud (Supabase) – Sicherheit!
- Projekt `https://inqhfkoxmftyellmrxop.supabase.co`, öffentlicher Key in `const CLOUD` in der Seite (ist öffentlich gedacht).
- Zugriff nur über RPCs `wl_get`/`wl_put`/`wl_get_vote`/`wl_put_vote` mit **Haushalts-Code**. Der echte Code darf **nie** ins Repo oder in Chats/externe Anfragen. `supabase-setup.sql` enthält nur den Platzhalter `EUER-HAUSHALTS-CODE`.
- Daten pro Gerät in localStorage (`anime-watchlist-v3`, `film-watchlist-v1`, `serie-watchlist-v1`, `wl-user`, `wl-code`, `anime-theme-v1` …) + Cloud-Abgleich. Keine persönlichen Daten des Nutzers (E-Mail, Namen) an externe Dienste schicken.

## 4. Aufbau des Codes (Blöcke mit Markern)
In `index.html` gibt es eingespielte Blöcke, die aus Quelldateien gebaut werden:
- CSS `/* KINO-START */…/* KINO-END */` (Redesign Hell/Dunkel)
- CSS `/* EXTRA-START */…` + JS `// EXTRAS-START…// EXTRAS-END` (Finder, Marathon, Quiz, Landkarte, Poster, Ticket, Regal, Tönung, Auto-Design, interaktiver Rewind; enthält `RT`-Laufzeiten über `__RT_RAW__`)
- CSS `/* THEMES-START */…` + JS `// THEMES-START…` (Designs Kinopalast `deco`, Tiefsee `sea`, Origami `paper`; Szenen-Ebenen `#tfx` hinter, `#tfo` über dem Inhalt; `thSwitch`, `thIntro`, `thConfetti` …)
- CSS `/* KISTE-START */…` + JS `// KISTE-START…` (inszeniertes Kisten-Öffnen, Präfix `kx-`)
- JS `// GESCHENK-START…` vor `chList` (Geschenk-Kisten `CH_GIFTS`, aktuell `g1` für beide)
- CSS `/* BEWEGUNG-START */…` (ganz am Ende) + JS `// BEWEGUNG-START…// BEWEGUNG-END` (direkt vor `render()`): Bewegungs-System, Startseite mit Tipps im freien Platz, Karten mit Haken + Bewertungs-Blatt, Gesten, Animationen 1–31, Symbole Emoji/Linien, Ruhige Szene (Phase 1); Filmabend-Programmheft (`xo.k="fa"`), Heute Abend, „Auf drei!“ (`blind`), rollende Zahlen über `data-odo` (Phase 2); ein Fenster-System (Blatt/Fenster mit × rechts), eine Navigation am Handy (kein Hamburger), Spiel-Ecke-Karte, Verlauf mit ⋯-Menü, Reaktionen, Einladungen, Kalender (.ics), „Demnächst“, Haptik (Phase 3). Details in `uebergabe.md` (Abschnitte „Phase 1“ bis „Phase 3“).
- CSS `/* ABO-START */…` (nach `UNSLOP-END`) + JS `// ABO-START…// ABO-END` (vor `// BEWEGUNG-END`): „Eure Abos“, „Jetzt im Abo“, Regie & Besetzung, „Mehr mit …“ (Phase 5).
- JS `// WIDGET-START…// WIDGET-END` (vor dem Start-`cloudPull()`): Bewerten per Link vom Marvel-Widget (`?bewerten=…&titel=…&punkte=…`), Details in `uebergabe.md`.
- CSS `/* VIDEOTHEK-START */…` (nach `ABO-END`) + JS `// VIDEOTHEK-START…` und `// VIDEOTHEK3D-START…` (vor `// BEWEGUNG-END`): Videothek mit 3D-Regalwand, Theke mit Deko, Kassette, Suche, Lichtkegel-Filter, Gang-Übersicht, Begehen, Hüllen-Malern und flacher Ersatz-Ansicht.
- Katalog: `katalog.js` wird per `<script src="katalog.js?v=<sha1>">` vor dem App-Skript geladen. Bei Katalog-Änderungen den `?v=`-Wert mitändern, sonst halten Browser und Cache die alte Datei.
- **Wichtig:** Die Quelldateien (kino.css, extras.css/js, themes.css/js, kiste.css/js, gift.js, Build-Skripte `build_all.sh`, `apply*.py`, Katalog-Pipeline `cat2/*`) lagen nur im Scratchpad der alten Session und sind **nicht** im Repo. In einer neuen Session direkt in `index.html` zwischen den Markern arbeiten (Marker beibehalten!).
- Designs: light, dark, purple (Johann/Manga), baby (Josefine/Einhorn), deco, sea, paper, auto.
- Bewertungen 1–10 (`RMIN=1`, `RMAX=10`), Kisten/Gegenstände/Sets/XP/Haustier, Rewind, Swipen, Glocke, Empfehlungen, Weiterschauen – Details in `uebergabe.md`.
- Bewerten auf der Watchlist: Haken auf dem Cover (`.ck`) → Bewertungs-Blatt (`rateId`, Kontext `"rs"`), in „Zusammen“ „Auf drei!“ (verdeckt bewerten, gemeinsam aufdecken). Keine Regler mehr auf den Karten. Das Info-Fenster hat die Hauptaktion („Gesehen – jetzt bewerten“ bzw. „Zurück in die Watchlist“).
- Neue geteilte Daten: `ST[k].blind` (verdeckte Bewertungen), `ST.film.x.tonight` (Heute Abend), `ST.film.x.re` (Reaktionen), `ST.film.x.inv` (Einladung).
- Am Handy gibt es keine Seitenleiste mehr: Navigation = untere Leiste + Ich-Blatt (`accPanel(true)`). Stöbern/Extras/Glocke sind am Handy Blätter, am Desktop Fenster (`#mvscr` = Scrim).

## 5. Bekannte Fallen
- Neue Klassen/`@keyframes` vorher suchen (viele kurze Namen; reservierte Präfixe `dc- se- pp- th- kx- mv`; vergeben sind z. B. `.ttl`, `.ok`, `.cl`, `.done`, `.turn`).
- Pseudo-Elemente nie in `:is()`.
- Keine Variable `top` (heißt `topTab`). Kein Hintergrund am `<html>` (sonst ist `#tfx` unsichtbar).
- Bei `prefers-reduced-motion` muss alles ruhig bleiben (`calm()`).
- `achCheck` (Abzeichen/Kisten) läuft spätestens 4 s nach dem Zeichnen (`achT0`).
- Der Cloud-Abgleich führt seit Phase 4 gleichzeitige Änderungen zusammen (3-Wege mit Basis `wl-cloud-base-<bereich>`, `mvMerge3`). Neue gemeinsame Felder am besten als Objekte mit eindeutigen Schlüsseln anlegen (die werden sauber zusammengeführt); Arrays werden als Mengen bzw. nach `id` zusammengeführt.
- **Design-Regeln seit dem unslop-Durchgang** (alle Designs außer Baby): kein Glow an Bedienelementen, keine Verläufe zwischen zwei Farbtönen auf Knöpfen/Reitern/Text, keine Versalien mit Sperrung bei kleinen Beschriftungen, Pink/Lila nur für Josefine/Johann, in Hell & Dunkel ist Bernstein (`--acc`) der einzige Akzent. Anpassungen gehören in den Block `/* UNSLOP-START */ … /* UNSLOP-END */`. Sicherung des Stands davor: Branch `sicherung-vor-unslop`.
- In Blöcken, die vor dem Ende des App-Skripts stehen (BEWEGUNG, ABO), keine `const`-Werte von weiter unten **beim Laden** anfassen (z. B. `XO_T`) – das bricht den Start ab. In Funktionen ist es egal. Die Tests (`tests/13-rundgang`) fangen so etwas.
- Klassen `.mvfly` (id) und `.mvmenu` sind vergeben (Phase 3 nutzt `.mvflye`, `.mvhmenu`). Modal-Zustände von Phase 3 (`mvHM`) werden in allen vier Schließ-Wegen zurückgesetzt.
- `render()` baut auch Modal und Extras-Seite (`xoRender`) jedes Mal neu: Zustände in `blind`/`xo` halten, einmalige Animationen per JS (WAAPI) statt CSS-Animation. Für rollende Zahlen `data-odo="eindeutiger-schlüssel"` verwenden.
- Gegenstände in Kisten werden **berechnet**, nicht gespeichert – nie Kisten in die bestehende Ziehungs-Reihe einfügen (siehe Geschenk-Kisten).
- Wikipedia-API (`api.php`) war stark gedrosselt (429) → `Spezial:Exportieren` (POST, viele Seiten pro Anfrage) nutzen. AniList braucht eigenen User-Agent („watchlist-builder/1.0“), Wikimedia-UA ohne persönliche Kontaktdaten.

## 6. Testen
- **Testsammlung im Repo:** `cd tests && node run.js` (startet einen eigenen Server, 19 Dateien, ~14 Min.; einzelne: `node run.js 03 14`). Läuft bei jedem Push auch auf GitHub („Actions“). Nach jeder Änderung laufen lassen und neue Funktionen mit einer eigenen `NN-name.test.js` abdecken (Muster in `tests/README.md`).
- Lokaler Server von Hand: `python3 -m http.server 5178` im Repo-Ordner; Chromium + Playwright sind vorinstalliert (`require('playwright')`).
- Die Geschenk-Kiste geht nach dem Laden von selbst auf → in Tests nach `goto`: `chShow=()=>{};if(chOn){chOn=false;chRender()}`. Für Tests `cState="ok"` setzen; Testdaten über localStorage (`wl-user`, `wl-code`="x", `wl-howto-hide`, `wl-th-intro`).
- In der Tiefsee schweben Karten → in Playwright `#grid .card{animation:none}` injizieren.
- Parallel laufende Browser-Tests führen zu Zeitüberschreitungen – nacheinander ausführen.
- Prüfen: keine `pageerror`, kein seitliches Scrollen (390/340 px), alle 8 Designs, Handy + Desktop.

## 7. UX-Umbau: nächste Schritte (vom Nutzer so bestellt)
- Phase 1 (fertig): Bewegungs-System, Startseite, Karten ohne Regler, Animationen.
- Phase 2 (fertig): Filmabend als Programmheft (Zeit & Stimmung → Kandidaten → würfeln/swipen → „Heute läuft …“ mit Licht-aus je Design → Banner „Heute Abend“/„Wie war's?“), „Auf drei!“ (ein oder zwei Handys), „Zurück in die Watchlist“ im Info-Fenster (mit Tausch bei voller Liste), rollende Zahlen und Beschriftungen an vielen Stellen.
- Abendkurs (25.12.2026, wartet auf Freigabe): dritte Seite `abendkurs.html`, Programmieren lernen auf fünf Kassetten. Nutzt den Design-Plan von AniLog Studio für einen anderen Zweck und hat mit den Watchlist-Daten nichts zu tun. Vorschau-Artifact „Abendkurs auf Kassette“. Details in `uebergabe.md`.
- WatchGoat (live seit 19.12.2026, https://pxrple01.github.io/soulwatch12/watchgoat.html): zweite Seite im Stil des Skills AniLog Studio, zehn Titel aus Soul Watch mit je drei frei mischbaren Ausgaben (Hülle/Banner von TMDB, 30 eigene WebGL-Modelle). Liest Soul Watch nur. Sicherung davor: Branch `sicherung-vor-anilog`. Details in `uebergabe.md`.
- Videothek (live seit 14.12.2026): 3D-Regalwand (nicht begehbar) mit VHS-Hüllen, Gänge nach Genre wie im Vorbild „Midnight Video“, eigene Hüllen-Gestaltung mit Leihkarte, Meshy-Hülle in der Hand. Vorschau-Artifact „Watchlist – Vorschau Videothek“.
- Videothek v2 (live seit 14.12.2026): Ideen 4, 5, 6, 7, 8, 10, 11, 12 – Kassette herausnehmen und einlegen, Licht & Ton, Suche mit Kameraflug, Lichtkegel-Filter, Gang-Übersicht, Tastatur/Screenreader, begehbare Videothek („Betreten“), Theke mit Röhrenfernseher, Popcorn-Maschine und Aufsteller „Film des Monats“. Details in `uebergabe.md`. Meshy-Konto ist angemeldet, ~321 Credits übrig. Gleiches Vorschau-Artifact „Watchlist – Vorschau Videothek“ (neue Version).
- Videothek v3 (live seit 14.12.2026): Ideen 1, 2, 3, 5, 7, 9, 10, 11 – echte Schatten, Kontaktschatten, eingebackene Ambient Occlusion, Leuchten (Bloom), Tag/Nacht nach Uhrzeit, VHS-Filter mit Camcorder-Datum, Ventilatoren/Popcorn/Fernsehlicht, abgegriffene Hüllen mit Preisaufklebern; Ansicht-Menü (Licht, Grafik Hoch/Mittel/Sparsam, VHS). Details in `uebergabe.md`. Gleiches Vorschau-Artifact (neue Version).
- Phase 5 (fertig, live seit 28.11.2026): „Eure Abos“ (Karten, Filmabend, Wo läuft's?), „Jetzt im Abo“ in der Glocke, Regie & Besetzung mit „Mehr mit …“, deutsche Texte für 956 Animes, Tests im Repo + GitHub-Prüfung. Vorschau-Artifact „Watchlist – Vorschau Abos & Besetzung“.
- Ideen-Liste vom 28.11.2026, die der Nutzer noch auswählen kann: A Adventskalender (ab 1.12.), B Kino-Aushang, C Zeitkapsel, D „Die App tippt mit“, E Film-Bingo, F Szenenbild-Rätsel, G Filmgeschichte als Filmstreifen, H Brücken-Film, I Filmfiguren, J Filmuniversum; außerdem noch offen: Veto-Joker, „Heute vor einem Jahr“ + Tagebuch, Filmabend-Serie, Countdown im Banner, Monats-Rückblick, Spoiler-Schutz, automatische Cloud-Sicherung, echte Push-Mitteilungen über Supabase.
- unslop-Durchgang (fertig, live seit 27.11.2026): ruhigere Bedienung, Saallicht-Bernstein in Hell & Dunkel, alle Designs außer Baby, Skill von Damir Sokolovsky (CC BY 4.0). Vorschau-Artifact „Watchlist – Vorschau unslop“ mit Umschalter Vorher/Nachher. Details in `uebergabe.md`.
- Phase 4 (fertig, live seit 19.11.2026): Zusammenführen im Cloud-Abgleich, Tipp-Spiel „Was gibt …?“ mit „Wie gut kennt ihr euch?“, Abspann nach „Auf drei!“, „Passt zu euch beiden“ in %, „Wo läuft's?“ (TMDB), Katalog als eigene Datei (≈ 30 % schnellerer Start). Vorschau-Artifact „Watchlist – Vorschau Phase 4“.
- Phase 3 (fertig, live seit 19.11.2026): ein Fenster-System, eine Navigation am Handy, Spiel-Ecke, Verlauf mit ⋯-Menü, Reaktionen, Einladungen, Kalender (.ics), „Demnächst“, Haptik-Experiment, Kleinkram. Vorschau-Artifact „Watchlist – Vorschau Phase 3“ (Demo-Daten, Cloud aus).
- Nicht gewünscht: Live-Anzeige „X ist gerade da“ (hat der Nutzer ausdrücklich abgelehnt).
- **Phase 3:** Reaktionen/Einladungen zwischen den beiden (über `ST.film.x` wie Empfehlungen), Kalender-Termin (.ics) statt Push + Ansicht „Demnächst“, Verlauf mit ⋯-Menü statt kleiner −/+/×, Glocke als Blatt, eine Navigation am Handy (Hamburger weg), Spiel-Ecke in der Leiste bündeln, ein einheitliches Fenster-System, Haptik-Experiment (iOS-Schalter-Trick).
- Die Vorschau-Seite (Artifact „Watchlist-Vorschau“) zeigt alle Animationen und Abläufe als Referenz.

## 8. Offene Punkte / Ideen
- Nutzer: neue Adresse auf allen Geräten öffnen, Person + Haushalts-Code eingeben, Home-Bildschirm-Symbol neu anlegen; Netlify abschalten.
- Katalog ist ausgelagert (Phase 4). Weitere Ideen fürs Laden: Beschreibungstexte in eine dritte, später geladene Datei, Cover-URL-Präfixe kürzen, bei Animes `plot` aus `desc` ableiten.
- 94 Animes haben weiterhin nur eine englische Beschreibung (bei TMDB gibt es keinen deutschen Text).
- Push-Mitteilungen aufs gesperrte Handy gibt es nicht (bräuchte Server-Versand).
