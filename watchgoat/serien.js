// WatchGoat · Regie der zehn Bänder. Titel und Fortschritt kommen aus Soul Watch (soul = ID im Soul-Watch-Katalog),
// Folgen aus watchgoat/folgen.js. Hier stehen nur die gestalteten Teile.
// Jeder Titel hat drei Ausgaben A, B und C. Hülle, Banner und Modell lassen sich frei mischen.
//   huellen: [Name, TMDB-Poster ohne Schrift]   banner: [Name, Bildbeschreibung, TMDB-Szenenbild ohne Schrift]
//   Bilder werden wie in Soul Watch direkt von image.tmdb.org geladen (nicht im Repo gespeichert).
//   Ohne Netz zeigt die Hülle die gezeichnete Ersatzhülle watchgoat/huellen/<id>-a.svg.
//   Modell → watchgoat/modelle/<id>-a.js (b, c)
// regie = Empfehlung (Hülle, Banner, Modell), z. B. 'BAC'.
window.WG_SERIEN = [
  {
    id: 'fmab', soul: 'fmab', bereich: 'anime', titel: 'Fullmetal Alchemist', zusatz: 'Brotherhood', ruecken: 'Fullmetal', kana: '鋼の錬金術師', land: 'JP', studio: 'Bones', genre: 'Abenteuer',
    farben: { black: '#1a0a0a', dye: '#b3201c', letter: '#fff1d6', spot: '#f2c14e' },
    marke: { oben: 'BROTHERHOOD', zeilen: ['FULLMETAL', 'ALCHEMIST'], schrift: 'barlow', fill: ['#fffaf0', '#f2c14e'], kante: '#2a0706', akzent: '#d8261f' },
    regie: 'ABB',
    huellen: [['Die Brüder', '/iAld03IP69UEpqQbVWoRBvjqkqX.jpg'], ['Ensemble', '/1vUS6jajouERVFZXZ1dl5AECMww.jpg'], ['Mustangs Truppe', '/14W0OGmRgxNuMFRgMWTau02JS6z.jpg']],
    banner: [
      ['Abendrot', 'Al in seiner Rüstung vor einem glühenden Abendhimmel.', '/2UG177tWHy7xRmMKWJHB7nAUmKd.jpg'],
      ['Gefecht', 'Ed, Al und ihre Verbündeten mitten im Kampf, Blitze der Alchemie.', '/A6tMQAo6t6eRFCPhsrShmxZLqFB.jpg'],
      ['Freunde', 'Roy Mustang, Ed, Al und Winry vor hellem Gelb.', '/lY12qhlsm9JJ3I2PyAZNkpU9a5h.jpg']
    ],
    modelle: [
      ['Die Uhr der Staatsalchemisten', 'Deckel öffnen', 'Die silberne Uhr pendelt an ihrer Kette. Sie hält an, dreht sich zu dir und der Deckel springt auf. Innen ist deine Folge eingraviert, genau dort, wo Ed sein Datum eingeritzt hat.'],
      ['Der Transmutationskreis', 'Kreis schließen', 'Kreidelinien ziehen sich auf dem Steinboden von selbst nach. Der Kreis schließt sich, blaue Blitze zucken und aus dem Boden wächst eine Steinsäule. Auf ihrer Tafel steht deine Folge.'],
      ['Der Stein der Weisen', 'Stein erwecken', 'Ein roter Stein schwebt über dem Glaskolben und pulsiert wie ein Herz. Er bricht entlang seiner Kanten auf, die Hälften schweben auseinander und im leuchtenden Kern steht deine Folge.']
    ]
  },
  {
    id: 'monster', soul: 'monster', bereich: 'anime', titel: 'Monster', kana: 'モンスター', land: 'JP', studio: 'Madhouse', genre: 'Thriller',
    farben: { black: '#0e1522', dye: '#8e1f1a', letter: '#f4ecdc', spot: '#e9b14c' },
    marke: { oben: 'NAOKI URASAWA', zeilen: ['MONSTER'], schrift: 'serif', fill: ['#f7f1e3', '#d9cdb4'], kante: '#0a0f19', akzent: '#b3261e', sperrung: 18 },
    regie: 'ACC',
    huellen: [['Johan', '/eRXajbBokRaM9BzfRG6u52MtRsG.jpg'], ['Gasse', '/zxpfyOZI8NlF1kBFw6OJVCfJuss.jpg'], ['Skizze', '/3weRTHgTjw6UagOv03YtpYglRr4.jpg']],
    banner: [
      ['Nachtstadt', 'Johan im Schatten über einer nächtlichen Stadt.', '/32xT9ZrES24aNlLdzh6130klM1A.jpg'],
      ['Verfolgung', 'Dr. Tenma mit gezogener Waffe in einem dunklen Gang.', '/15ikWbR3dO9Uj9ufFiynCcEBWB4.jpg'],
      ['Ödland', 'Eine weite, gezeichnete Landschaft, klein darin zwei Gestalten.', '/cPwLebZtHVk6tp2YIbYIKTKewQf.jpg']
    ],
    modelle: [
      ['Das Monster ohne Namen', 'Buch aufschlagen', 'Der Wind blättert im alten Bilderbuch. Er legt sich, der Einband klappt auf und zwei Seiten wenden sich. Auf der rechten Seite steht deine Folge.'],
      ['Die Krankenakte', 'Akte öffnen', 'Die Krankenakte liegt unter der Schreibtischlampe, die Seiten zittern im Luftzug. Der Deckel klappt auf, die Klammer springt ab und auf dem Aufnahmebogen steht deine Folge als Aktenzeichen.'],
      ['Die Schreibmaschine', 'Tippen', 'Die Typenhebel der alten Schreibmaschine klappern, wie Lunge, der in Gedanken immer mittippt. Der Wagen ruckt, das Papier rollt hoch und darauf ist deine Folge getippt.']
    ]
  },
  {
    id: 'pp', soul: 'pp', bereich: 'anime', titel: 'Psycho-Pass', kana: 'サイコパス', land: 'JP', studio: 'Production I.G', genre: 'Krimi',
    farben: { black: '#051319', dye: '#0b8fa3', letter: '#eafcff', spot: '#ff4f7a' },
    marke: { oben: 'SIBYL SYSTEM', zeilen: ['PSYCHO-PASS'], schrift: 'barlow', fill: ['#ffffff', '#7af3ff'], kante: '#03222b', akzent: '#19d3e6' },
    regie: 'CAB',
    huellen: [['Duo', '/uMH8nQqyJtzCf95O3Dsfcnyq8il.jpg'], ['Spiegelstadt', '/54KdAptdGXQ2kc2mM6jW5Z20U6O.jpg'], ['Akane', '/6qSOTDubiVdKk85Mf7ItcH3B8Q.jpg']],
    banner: [
      ['Gegenüber', 'Makishima und Kogami stehen sich über der nächtlichen Stadt gegenüber.', '/pCAlwMNuBmWPBY1uwgHQKgwzB8t.jpg'],
      ['Einheit 1', 'Die Ermittler der Einheit 1 vor türkisem Datenleuchten.', '/75pCVVDXBsQetY0OFrd1yXvU92v.jpg'],
      ['Dämmerung', 'Kogami, Makishima und Kagari im kühlen Abendlicht.', '/2HtnTJLs3CDUTu6ug8rib5vNnU2.jpg']
    ],
    modelle: [
      ['Der Dominator', 'Kern freilegen', 'Die Waffe schwebt und summt, ihre Linien pulsieren. Sie dreht sich ins Profil, die Schalen fahren auseinander und im freigelegten Kern leuchtet deine Folge als Messwert.'],
      ['Die Drohne', 'Scan starten', 'Eine Drohne des Büros für Öffentliche Sicherheit schwebt über der Straße. Sie richtet ihren Scanner auf dich, ein Lichtkegel tastet dich ab und das Hologramm zeigt deine Folge als Farbtonwert.'],
      ['Das Absperrband', 'Tatort sichern', 'Ein Absperrpfosten summt am Tatort. Er fährt das Hologramm-Band aus, die Schrift läuft durch und bleibt bei deiner Folge stehen.']
    ]
  },
  {
    id: 'edge', soul: 'edge', bereich: 'anime', titel: 'Cyberpunk', zusatz: 'Edgerunners', ruecken: 'Edgerunners', kana: 'エッジランナーズ', land: 'JP', studio: 'Trigger', genre: 'Action',
    farben: { black: '#140b26', dye: '#e0246b', letter: '#fff9c9', spot: '#f5ea14' },
    marke: { zeilen: ['CYBERPUNK', 'EDGERUNNERS'], schrift: 'barlow', fill: ['#fffbd0', '#f5ea14'], kante: '#1a0b2c', akzent: '#ff2a6d', versatz: '#00e5ff' },
    regie: 'BAB',
    huellen: [['David', '/oHeGrTa47prc5NGZTkG6cNsCzX9.jpg'], ['Lucy', '/5FpceUCTYfHAfAY9f8Ys3jOVMG3.jpg'], ['Crew', '/7SyuwA5SfyvPDmhHbFqwskolgYW.jpg']],
    banner: [
      ['Hochbahn', 'David und seine Crew im Waggon der Hochbahn.', '/he4mtQe9KWsXpScDf3seER8Pkq6.jpg'],
      ['Sandevistan', 'Grünes Implantatlicht in der Dunkelheit von Night City.', '/qHYdWT5NYqtlYpvQKOqZaq2mTrk.jpg'],
      ['Türme', 'David vor gelb leuchtenden Hochhäusern.', '/aQJW88GolybGrVqzIC2hI6coUr.jpg']
    ],
    modelle: [
      ['Die Hochbahn', 'Bahn anhalten', 'Der Wagen rast über die Hochbahn, die Schwellen fliegen vorbei. Er bremst, federt aus, die Tür gleitet auf und die Zielanzeige springt auf deine Folge.'],
      ['Der Sandevistan', 'Zeit anhalten', 'Das Implantat liegt im Neonlicht, Strom flackert durch die Wirbel. Dann leuchten die Segmente nacheinander grün auf, die Zeit wird zäh, Nachbilder ziehen hinterher und die Anzeige bleibt bei deiner Folge stehen.'],
      ['Der Getränkeautomat', 'Dose ziehen', 'Der Automat brummt, die Werbung flackert. Eine Taste leuchtet, eine Dose fällt polternd ins Fach und rollt nach vorn. Auf dem Etikett steht deine Folge.']
    ]
  },
  {
    id: 'berserk', soul: 'berserk', bereich: 'anime', titel: 'Berserk', kana: '剣風伝奇ベルセルク', land: 'JP', studio: 'OLM', genre: 'Dark Fantasy',
    farben: { black: '#140d0c', dye: '#8f1d16', letter: '#f1e6d0', spot: '#d6a243' },
    marke: { oben: 'DIE BANDE DES FALKEN', zeilen: ['BERSERK'], schrift: 'serif', fill: ['#f6ead2', '#c79a52'], kante: '#160806', akzent: '#9e1b12', sperrung: 6 },
    regie: 'BCB',
    huellen: [['Guts', '/fabCQPYKcPLLpaD3qIDHB71QIxK.jpg'], ['Falke', '/oTVkAG1Lxl1B5d4NNhJc4M6gZPG.jpg'], ['Helm', '/3rRR3mZwZnrziE76anyBN00Yydz.jpg']],
    banner: [
      ['Die Bande', 'Guts und die Bande des Falken in Rüstung.', '/99Y64VK0KwyRWfaW6VdpDfPKNMo.jpg'],
      ['Klinge', 'Guts mit seinem Schwert in rotem Licht.', '/bXi8lEPppxvtNFDkgIw7nj19psC.jpg'],
      ['Abendrot', 'Eine Gestalt am Rand eines roten Sonnenuntergangs.', '/mXkJMa2knVF8x5JgKkWjyZ9oQ56.jpg']
    ],
    modelle: [
      ['Das Banner der Falken', 'Wind anhalten', 'Das Banner schlägt im Wind. Der Wind legt sich, der Stoff fällt glatt und unter dem Falken steht deine Folge.'],
      ['Der Behelit', 'Behelit wecken', 'Das rote Ei rollt unruhig hin und her, sein Gesicht ist durcheinander. Es bleibt stehen, Augen, Nase und Mund rücken an ihren Platz und auf der Stirn erscheint deine Folge.'],
      ['Der Söldnerhelm', 'Visier öffnen', 'Der eiserne Helm steckt auf einer Lanze im Feldlager, der Federbusch flattert. Er dreht sich zu dir, das Visier klappt hoch und innen ist deine Folge ins Futter geritzt.']
    ]
  },
  {
    id: 'pingpong', soul: 'pingpong', bereich: 'anime', titel: 'Ping Pong', zusatz: 'The Animation', kana: 'ピンポン', land: 'JP', studio: 'Tatsunoko', genre: 'Sport',
    farben: { black: '#13304b', dye: '#e2352b', letter: '#fff6e0', spot: '#3fb37a' },
    marke: { oben: 'THE ANIMATION', zeilen: ['PING PONG'], schrift: 'barlow', fill: ['#fff6e0', '#fff6e0'], kante: '#13304b', akzent: '#e2352b', versatz: '#3fb37a' },
    regie: 'BBA',
    huellen: [['Held', '/dtkPYTlZrXa2enx5LgYVbSHWSRb.jpg'], ['Club', '/2pfuNTbTUF8OIbMmqL4QjGrbky6.jpg'], ['Tisch', '/qnbcv1Dr0ZLkAsQVCuAjzltQCm2.jpg']],
    banner: [
      ['Der Held', 'Peco springt durch einen bunten, leuchtenden Himmel.', '/1rEPk87q49PspQmBJ74bwsXBVkH.jpg'],
      ['Kong Wenge', 'Kong Wenge schlägt in der dunklen Halle auf.', '/aKVmXbGIC0XXhrslG4sEtHaOmNz.jpg'],
      ['Schmetterling', 'Smile allein im Clubraum, Licht fällt durchs Fenster.', '/qWm8MGC88kTWpiwHfITaViHEa6A.jpg']
    ],
    modelle: [
      ['Die Zähltafel', 'Punkte zählen', 'Ein Ball springt über der Zähltafel hin und her. Er fällt in die Ablage, die Karten klappen nacheinander um und zeigen deine Folge als Spielstand. Ein Satz geht bis 11, die Serie auch.'],
      ['Der Ball', 'Ball stoppen', 'Der Ball tanzt mit Topspin auf der Tischkante. Er verliert seinen Drall, rollt aus, dreht sich zu dir und sein Stempel zeigt deine Folge.'],
      ['Der Pokal', 'Pokal heben', 'Der Pokal steht auf dem Sockel und blitzt im Hallenlicht. Er hebt sich, dreht sich einmal, Konfetti fällt und auf dem Schild ist deine Folge eingraviert.']
    ]
  },
  {
    id: 'bb', soul: 'tt0903747', bereich: 'serie', titel: 'Breaking Bad', kana: 'ブレイキング・バッド', land: 'US', studio: 'AMC', genre: 'Krimidrama',
    farben: { black: '#10201a', dye: '#2e7a3a', letter: '#fff3d0', spot: '#f4b52b' },
    marke: { zeilen: ['BREAKING', 'BAD'], kacheln: [['Br', 35], ['Ba', 56]], schrift: 'barlow', fill: ['#fff3d0', '#fff3d0'], kante: '#0c1a12', akzent: '#2e7a3a' },
    regie: 'BAC',
    huellen: [['Pilot', '/1hATIM5eAcObWBFnMXfwS7Y086U.jpg'], ['Heisenberg', '/nNqVVwbNTxrOD5FP7GJvdj0AXPt.jpg'], ['Lagerhalle', '/bMSbEx9vXCSGN4NEktjVIEuibn2.jpg']],
    banner: [
      ['Campingstühle', 'Walter und Jesse auf Campingstühlen in der Wüste.', '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg'],
      ['Sofa', 'Walter und Jesse in gelben Schutzanzügen auf einem alten Sofa.', '/gc8PfyTqzqltKPW3X0cIVUGmagz.jpg'],
      ['Gesichter', 'Jesse und Walter vor gelbem Hintergrund.', '/63FA8vwSZnXkGxedrDQwni4JuZN.jpg']
    ],
    modelle: [
      ['Das Wohnmobil', 'Tür öffnen', 'Das Wohnmobil wippt in der Wüste, aus dem Dachrohr steigt Dampf. Es kommt zur Ruhe, die Tür schwingt weit auf und innen hängt die grüne Elementkachel mit deiner Folge.'],
      ['Der Hut', 'Hut lüften', 'Der schwarze Hut liegt auf dem Tisch und dreht sich langsam. Er hebt sich, kippt zu dir und innen auf dem Schweißband steht deine Folge.'],
      ['Der Kolben', 'Reaktion starten', 'Über der Flamme blubbert der Erlenmeyerkolben. Die Lösung färbt sich blau, Kristalle sinken und auf dem Etikett erscheint deine Folge.']
    ]
  },
  {
    id: 'dark', soul: 'tt5753856', bereich: 'serie', titel: 'Dark', kana: 'ダーク', land: 'DE', studio: 'Netflix', genre: 'Mystery',
    farben: { black: '#0b1311', dye: '#2f4c40', letter: '#eeeee6', spot: '#f3c533' },
    marke: { oben: 'SIC MUNDUS CREATUS EST', zeilen: ['DARK'], schrift: 'serif', fill: ['#f4f4ee', '#cfd3cc'], kante: '#050807', akzent: '#f3c533', sperrung: 40 },
    regie: 'ABC',
    huellen: [['Wald', '/irlxOimQFvFE1cN2SsDOEF7JzBS.jpg'], ['Höhle', '/exHi54EpGhN9oHpKt8AJ8FBycxp.jpg'], ['Spiegelung', '/aMN3zSyT5IeVy2vGcycxEr4rIDv.jpg']],
    banner: [
      ['Höhle', 'Der Blick aus der Höhle hinaus in den nebligen Wald von Winden.', '/3jDXL4Xvj3AzDOF6UH1xeyHW8MH.jpg'],
      ['Regenjacke', 'Jonas in gelber Regenjacke an einer Landstraße am Wald.', '/2VpSajCTI26zddsp5cSjqfCBKEa.jpg'],
      ['Gespiegelt', 'Der gespiegelte Wald, in der Mitte der Höhleneingang.', '/75HgaphatW0PDI3XIHQWZUpbhn6.jpg']
    ],
    modelle: [
      ['Die Triquetra', 'Zeichen schließen', 'Drei verschlungene Bögen drehen sich und finden nicht zueinander. Sie bremsen, legen sich flach zum Zeichen von Winden und in der Mitte schiebt sich die Münze mit deiner Folge nach vorn.'],
      ['Die Wanduhr', 'Zeit zurückdrehen', 'In der Werkstatt des Uhrmachers tickt die Wanduhr, das Pendel schwingt. Die Zeiger rasen rückwärts, das Pendel steht still und im Datumsfenster rastet deine Folge ein.'],
      ['Die Tür in der Höhle', 'Tür öffnen', 'Tief in der Höhle steht eine Stahltür mit der Inschrift »Sic Mundus Creatus Est«. Das Rad dreht sich, die Tür schwingt auf, Licht fällt heraus und innen steht deine Folge an der Wand.']
    ]
  },
  {
    id: 'st', soul: 'tt4574334', bereich: 'serie', titel: 'Stranger Things', kana: 'ストレンジャー・シングス', land: 'US', studio: 'Netflix', genre: 'Mystery',
    farben: { black: '#0b0c1d', dye: '#c21f1f', letter: '#fbe9cf', spot: '#ffd447' },
    marke: { zeilen: ['STRANGER', 'THINGS'], schrift: 'serif', fill: ['#0b0c1d', '#0b0c1d'], kante: '#e3262a', akzent: '#e3262a', hohl: true },
    regie: 'AAB',
    huellen: [['Staffel 1', '/lSbgLDlokOAwUhzzIqqxb2pNbM0.jpg'], ['Abendstraße', '/oRIHuROTpPTmaC3vFkTxQxhj5eq.jpg'], ['Gewitter', '/uhFL71Ki2YIrhEq5Gsg2tTLa9eW.jpg']],
    banner: [
      ['Fahrräder', 'Die Freunde auf ihren Rädern vor dem Ortsschild von Hawkins, roter Himmel.', '/56v2KjBlU4XaOv9rVYEQypROD7P.jpg'],
      ['Tür', 'Eine Tür, hinter der rotes Licht flackert.', '/8zbAoryWbtH0DKdev8abFAjdufy.jpg'],
      ['Feuerwerk', 'Die Freunde unter einem Feuerwerk am Sommerabend.', '/rcA17r3hfHtRrk3Xs3hXrgGeSGT.jpg']
    ],
    modelle: [
      ['Der W20', 'Würfeln', 'Der Zwanzigseiter aus dem Keller wirbelt durch die Luft. Er fällt, springt zweimal auf und bleibt mit deiner Folge nach oben liegen.'],
      ['Das Funkgerät', 'Funken', 'Das Walkie-Talkie rauscht, die Antenne wackelt. Es fährt die Antenne aus, die Kanalanzeige flackert und bleibt bei deiner Folge stehen. Over.'],
      ['Der Spielautomat', 'Spiel starten', 'Im Palace Arcade blinkt der Automat, der Joystick wackelt. Eine Münze fällt, der Bildschirm springt an und in der Bestenliste steht deine Folge ganz oben.']
    ]
  },
  {
    id: 'lotr', soul: 'tt0120737', bereich: 'film', titel: 'Der Herr der Ringe', ruecken: 'Herr der Ringe', kana: 'ロード・オブ・ザ・リング', land: 'NZ', studio: 'New Line', genre: 'Fantasy', wort: 'Teil',
    farben: { black: '#140e07', dye: '#7f5314', letter: '#f7e8c2', spot: '#ff7b1c' },
    marke: { oben: 'DIE TRILOGIE', zeilen: ['DER HERR', 'DER RINGE'], schrift: 'serif', fill: ['#fff3cf', '#e0a63a'], kante: '#1d1205', akzent: '#ff7b1c' },
    regie: 'CAA',
    huellen: [['Die Gefährten', '/6ydhsPPznlsaU3QPX8DJdHab6IP.jpg'], ['Die zwei Türme', '/5QuSs8FoGol4ZPpcBVycJuqQEuN.jpg'], ['Die Rückkehr', '/i2FMhWM8Y71C2x8jjMuaX1CKLOz.jpg']],
    banner: [
      ['Argonath', 'Die Boote der Gefährten zwischen den Königsstatuen am Anduin.', '/z51Wzj94hvAIsWfknifKTqKJRwp.jpg'],
      ['Emyn Muil', 'Eine kleine Gestalt in nassen Felsen, dahinter glüht Mordor.', '/6G73mNyooWAEQTpckPSnFxFoNmc.jpg'],
      ['Minas Tirith', 'Die weiße Stadt Minas Tirith am Fuß des Gebirges.', '/9xOmYwIKLX8pTlDaLKdrvkao8Ju.jpg']
    ],
    modelle: [
      ['Der Eine Ring', 'Ring fallen lassen', 'Der Ring kreiselt auf der Karte von Mittelerde wie eine Münze. Er taumelt, fällt flach, die Inschrift glüht auf und im Kreis brennt sich der nächste Teil ins Pergament.'],
      ['Stich', 'Klinge ziehen', 'Das Elbenschwert steckt in der Scheide und wartet. Es gleitet heraus, die Klinge glüht blau auf und in der Inschrift steht dein nächster Teil.'],
      ['Gandalfs Feuerwerk', 'Lunte zünden', 'Auf dem Wagen steht eine Rakete mit Gandalfs Zeichen, die Lunte zischt. Sie schießt nach oben, zerplatzt in goldene Funken und am Himmel leuchtet dein nächster Teil.']
    ]
  }
]
