# Werkzeug zum Abendkurs

Hier liegt alles, womit die Bilder von `abendkurs.html` gebaut wurden, und die Prüfung der Lektionen.
Die Seite selbst braucht diesen Ordner nicht.

## Lektionen prüfen

```bash
node werkzeug/abendkurs/pruefe-kurs.js          # alles prüfen (unter einer Sekunde)
node werkzeug/abendkurs/pruefe-kurs.js 1.2.0    # Band 1, Abend 2, Zahlensatz 0 ausführlich zeigen
node werkzeug/abendkurs/pruefe-kurs.js alle     # jeden Abend mit Antworten und Untertiteln ausgeben
```

Nach jeder Änderung an `abendkurs/kurs.js` oder `abendkurs/sprache.js` laufen lassen. Geprüft wird:

- Rechnet der Rekorder in allen 80 Fassungen (20 Abende × 4 Zahlensätze) wie echtes JavaScript?
- Gibt es immer genau vier Antworten, und zeigt jede falsche auf eine Zeile, die es gibt?
- Rechnen auch 3000 zufällig überspielte Fassungen richtig?
- Stehen die Beispiele aus Soul Watch wörtlich in `index.html`?

## Bilder neu bauen

Nötig sind Python mit `bpy` (Blender als Python-Paket), `numpy`, `scipy` und `Pillow`, dazu ein C-Compiler.
Am besten in einer Kopie dieses Ordners arbeiten, denn alles Fertige landet neben den Skripten.

```bash
gcc -O3 -march=native -ffast-math -fopenmp malen.c -o malen -lm    # der malerische Filter
python apotheke.py 2000 30          # Panorama: Breite in Pixeln, Rechenproben je Pixel. Ergibt apotheke.png
python huelle_schublade.py          # Hüllen-Druck, ergibt druck-schublade.png
```

Die Skripte suchen drei Schriften neben sich: `titel.ttf`, `text.ttf` und `mono.ttf`. Das sind
`barlow-condensed-800`, `barlow-700` und `sometype-mono-700` aus `abendkurs/schrift/`, mit `fontTools` von woff2 in ttf umgewandelt.

| Datei | baut |
|---|---|
| `bau.py` | Bühne, Material, Licht, Kamera und den malerischen Filter |
| `props.py` | Häuser, Bäume, Laternen, die Katze |
| `apotheke.py`, `stellwerk.py`, `jahrmarkt.py`, `waffelstand.py`, `hochhaus.py` | die fünf Panoramen (`abendkurs/bilder/`) |
| `druck.py` | Siebdruck: wenige Farben, harte Schatten, Raster nur im Schatten, Tintenlinie |
| `huelle_*.py` | die fünf Hüllen (`abendkurs/druck/`) |
| `malen.c` | der Filter, der aus dem Blender-Bild ein gemaltes macht |

**Wichtig:** Jedes Panorama hat dieselbe Kamera wie das 3D-Modell davor (`BUEHNE = …` im Skript, `buehne` im Modell).
Wer eine Kamera ändert, muss beide ändern, sonst schwebt das Modell.
