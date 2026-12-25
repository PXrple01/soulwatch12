// Abendkurs · Inhalt der fünf Kassetten
// Jeder Abend: code(p) baut den Code aus einem Zahlensatz p, ziel ist die gefragte Variable,
// falsch(p) nennt typische Irrtümer als [Wert, Zeile, Erklärung]. Die richtige Antwort steht nirgends:
// Sie wird immer vom Abspieler (sprache.js) ausgerechnet. Text in `…` erscheint als Code.
;(() => {
  'use strict'
  const AK = globalThis.AK = globalThis.AK || {}
  const summe = l => l.reduce((a, b) => a + b, 0)
  const z = v => AK.zeig(v)
  // Welche Art Rechnung steht rechts vom Gleichheitszeichen?
  const nurKopie = s => s.rechnung && !s.rechnung.op && s.rechnung.liest.length === 1 && !s.rechnung.liest[0].laenge && s.rechnung.liest[0].nr === undefined
  const rechnet = s => s.rechnung && s.rechnung.op
  const stimmt = { ja: 'stimmt', nein: 'stimmt nicht' }

  AK.kurs = [
    // ------------------------------------------------------------------ Band 0
    {
      id: 'schublade', titel: 'Die Schublade', thema: 'Variablen', wort: 'let', ort: 'Apotheke, kurz vor Ladenschluss',
      wozu: 'Ein Programm muss sich Dinge merken. Dafür gibt es Schubladen mit Namen.',
      frage: n => `Was liegt am Ende in \`${n}\`?`,
      echt: {
        titel: 'So merkt sich Soul Watch deinen Finger', datei: 'index.html',
        zeilen: ['let finDrag=false;', '// … und sobald dein Finger den Kompass berührt:', 'finDrag=true;'],
        text: 'Im Finder schiebst du einen Punkt über den Stimmungs-Kompass. In `finDrag` steht, ob dein Finger gerade drückt. Lässt du los, kommt wieder `false` hinein. `true` und `false` heißen ja und nein. Auch das sind Werte.'
      },
      satz: {
        let: s => nurKopie(s) ? `In ${s.rechnung.liest[0].name} liegt die ${z(s.wert)}. Eine Kopie davon kommt in die neue Schublade ${s.name}.`
          : rechnet(s) ? `Erst rechnen: ${s.rechnung.text} ist ${z(s.wert)}. Das kommt in die neue Schublade ${s.name}.`
          : `Eine neue Schublade bekommt den Namen ${s.name}. Hinein kommt die ${z(s.wert)}.`,
        '=': s => rechnet(s) ? `Erst rechnen: ${s.rechnung.text} ist ${z(s.wert)}. Dann kommt die ${z(s.wert)} in ${s.name}, die ${z(s.alt)} fliegt hinaus.`
          : `Die ${z(s.alt)} fliegt aus ${s.name} hinaus, die ${z(s.wert)} kommt hinein.`,
        fertig: s => `In ${s.name} liegt die ${z(s.wert)}.`
      },
      abende: [
        {
          titel: 'Ein Name, ein Wert', ziel: p => p.z,
          code: p => `let folge = ${p.a}\nlet staffel = ${p.b}`,
          zahlen: [{ a: 7, b: 2, z: 'folge' }, { a: 12, b: 3, z: 'staffel' }, { a: 5, b: 1, z: 'folge' }, { a: 24, b: 4, z: 'staffel' }],
          falsch: p => {
            const f = p.z === 'folge', da = f ? p.a : p.b, dort = f ? p.b : p.a, andere = f ? 'staffel' : 'folge', zl = f ? 1 : 2
            return [[dort, f ? 2 : 1, `Die ${dort} liegt in \`${andere}\`. Der Name links vom \`=\` sagt, in welche Schublade ein Wert kommt.`],
              [p.a + p.b, 2, 'Zwei Schubladen werden nicht zusammengezählt. Jede behält ihren eigenen Wert.'],
              [0, zl, `Leer bleibt \`${p.z}\` nicht. Zeile ${zl} legt die ${da} hinein.`]]
          },
          merke: '`let folge = 7` heißt: Nimm eine neue Schublade, schreib folge drauf und leg die 7 hinein.'
        },
        {
          titel: 'Raus mit dem alten', ziel: () => 'folge',
          code: p => `let folge = ${p.a}\nfolge = ${p.b}\nfolge = ${p.c}`,
          zahlen: [{ a: 7, b: 3, c: 5 }, { a: 2, b: 9, c: 4 }, { a: 10, b: 1, c: 6 }, { a: 8, b: 20, c: 3 }],
          falsch: p => [[p.a, 2, `Die ${p.a} lag nur am Anfang drin. Zeile 2 hat sie schon ersetzt.`],
            [p.b, 3, `Nach der ${p.b} kommt noch eine Zeile. Sie legt die ${p.c} hinein.`],
            [p.a + p.b + p.c, 2, '`=` zählt nichts dazu. Der alte Wert fliegt hinaus, der neue kommt hinein.']],
          merke: 'In eine Schublade passt genau ein Wert. Der neue wirft den alten hinaus.'
        },
        {
          titel: 'Eins weiter', ziel: () => 'folge',
          code: p => `let folge = ${p.a}\nfolge = folge + ${p.d}\nfolge = folge + ${p.d}`,
          zahlen: [{ a: 7, d: 1 }, { a: 3, d: 2 }, { a: 10, d: 5 }, { a: 20, d: 3 }],
          falsch: p => [[p.a + p.d, 3, `Das ist der Stand nach Zeile 2. Zeile 3 rechnet noch einmal ${p.d} dazu.`],
            [p.a, 2, `\`folge + ${p.d}\` wird nicht nur ausgerechnet. Das Ergebnis kommt auch wieder in \`folge\`.`],
            [2 * p.d, 2, `Rechts vom \`=\` steht \`folge\`. Dafür wird eingesetzt, was gerade drin liegt: ${p.a}.`],
            [p.d, 2, `Die ${p.d} kommt dazu. Sie ersetzt nicht, was schon drin liegt.`]],
          merke: 'Erst wird rechts vom `=` gerechnet. Dann kommt das Ergebnis links hinein.'
        },
        {
          titel: 'Die Kopie', ziel: () => 'neu',
          code: p => `let alt = ${p.a}\nlet neu = alt\nalt = ${p.c}`,
          zahlen: [{ a: 4, c: 9 }, { a: 6, c: 1 }, { a: 3, c: 8 }, { a: 15, c: 20 }],
          falsch: p => [[p.c, 3, `\`neu\` hat in Zeile 2 eine Kopie bekommen. Dass \`alt\` sich danach ändert, merkt \`neu\` nicht.`],
            [p.a + p.c, 3, 'Zusammengezählt wird hier nichts. Zeile 3 ersetzt nur den Wert in `alt`.'],
            [0, 2, `Leer bleibt \`neu\` nicht. Zeile 2 legt eine Kopie der ${p.a} hinein.`]],
          merke: '`let neu = alt` kopiert den Wert. Danach wissen die beiden Schubladen nichts mehr voneinander.'
        }
      ]
    },
    // ------------------------------------------------------------------ Band 1
    {
      id: 'weiche', titel: 'Die Weiche', thema: 'Bedingungen', wort: 'if', ort: 'Stellwerk, blaue Stunde',
      wozu: 'Ein Programm muss sich entscheiden können. Eine Frage, zwei Gleise.',
      frage: n => `Was steht am Ende in \`${n}\`?`,
      echt: {
        titel: 'So entscheidet Soul Watch über Konfetti', datei: 'index.html',
        zeilen: ['if(n>=RMAX)confetti()'],
        text: '`n` ist deine Bewertung, `RMAX` die höchste, also 10. Bei vollen zehn Punkten regnet es Konfetti. Bei 9 passiert nichts, denn ohne `else` geht es einfach weiter. Wie das Konfetti entsteht, zeigt die nächste Kassette.'
      },
      satz: {
        let: s => `Auf der Tafel steht jetzt ${s.name}: ${z(s.wert)}.`,
        if: s => s.ja ? `${s.rechnung.text}? Das stimmt. Die Weiche stellt sich auf die Klammer.`
          : s.sonst ? `${s.rechnung.text}? Stimmt nicht. Die Weiche stellt sich auf else.`
          : `${s.rechnung.text}? Stimmt nicht. Der Zug fährt an der Klammer vorbei.`,
        '=': s => rechnet(s) ? `Halt in der Klammer: ${s.rechnung.text} ist ${z(s.wert)}. Das steht jetzt in ${s.name}.` : `Halt in der Klammer: ${s.name} springt von ${z(s.alt)} auf ${z(s.wert)}.`,
        fertig: s => `Endstation. In ${s.name} steht ${z(s.wert)}.`
      },
      abende: [
        {
          titel: 'Nur wenn', ziel: () => 'preis',
          code: p => `let alter = ${p.a}\nlet preis = ${p.p}\nif (alter < ${p.g}) {\n  preis = ${p.n}\n}`,
          zahlen: [{ a: 14, g: 16, p: 12, n: 8 }, { a: 19, g: 16, p: 12, n: 8 }, { a: 9, g: 12, p: 10, n: 5 }, { a: 40, g: 18, p: 15, n: 7 }],
          falsch: p => p.a < p.g
            ? [[p.p, 3, `${p.a} < ${p.g} stimmt. Also läuft auch, was in der Klammer steht.`], [p.a, 1, `${p.a} ist \`alter\`. Gefragt ist \`preis\`.`], [p.p + p.n, 4, `\`=\` ersetzt den alten Wert. Die ${p.p} wird nicht aufgehoben.`]]
            : [[p.n, 3, `${p.a} < ${p.g} stimmt nicht. Die Klammer wird übersprungen.`], [p.a, 1, `${p.a} ist \`alter\`. Gefragt ist \`preis\`.`], [0, 2, `Auch ohne Klammer hat \`preis\` schon einen Wert: die ${p.p} aus Zeile 2.`]],
          merke: 'Was in der geschweiften Klammer steht, läuft nur, wenn die Frage mit ja beantwortet wird.'
        },
        {
          titel: 'Sonst', ziel: () => 'note',
          code: p => `let punkte = ${p.k}\nlet note = 0\nif (punkte >= ${p.g}) {\n  note = ${p.a}\n} else {\n  note = ${p.b}\n}`,
          zahlen: [{ k: 42, g: 50, a: 1, b: 5 }, { k: 63, g: 50, a: 1, b: 5 }, { k: 18, g: 20, a: 2, b: 6 }, { k: 31, g: 30, a: 3, b: 4 }],
          falsch: p => [p.k >= p.g ? [p.b, 5, '`else` heißt sonst. Diese Klammer läuft nur, wenn die Frage oben nicht stimmt.'] : [p.a, 3, `${p.k} >= ${p.g} stimmt nicht. Also läuft die Klammer hinter \`else\`.`],
            [0, 2, 'Bei 0 bleibt es nicht. Eine der beiden Klammern läuft immer.'],
            [p.a + p.b, 5, 'Es läuft immer nur eine der beiden Klammern, nie beide.']],
          merke: '`if` und `else` sind zwei Gleise. Der Zug nimmt genau eins davon.'
        },
        {
          titel: 'Genau auf der Grenze', ziel: () => 'bahn',
          code: p => `let hoehe = ${p.h}\nlet bahn = ${p.a}\nif (hoehe ${p.op} ${p.g}) {\n  bahn = ${p.b}\n}`,
          zahlen: [{ h: 120, op: '>', g: 120, a: 1, b: 2 }, { h: 120, op: '>=', g: 120, a: 1, b: 2 }, { h: 99, op: '<', g: 99, a: 3, b: 7 }, { h: 80, op: '<=', g: 80, a: 4, b: 6 }],
          falsch: p => {
            const wort = { '>': 'größer', '<': 'kleiner', '>=': 'größer oder gleich', '<=': 'kleiner oder gleich' }[p.op], gleich = p.op.length > 1
            return [gleich ? [p.a, 3, `\`${p.op}\` heißt ${wort}. Gleich reicht hier also, die Klammer läuft.`] : [p.b, 3, `\`${p.op}\` heißt ${wort}. ${p.h} ist aber nicht ${wort} als ${p.g}, sondern gleich. Die Klammer wird übersprungen.`],
              [p.h, 1, `${p.h} ist \`hoehe\`. Gefragt ist \`bahn\`.`],
              [p.a + p.b, 4, '`=` ersetzt den alten Wert. Es zählt nichts dazu.']]
          },
          merke: '`>` heißt größer, `>=` heißt größer oder gleich. Auf der Grenze macht genau das den Unterschied.'
        },
        {
          titel: 'Zwei Weichen', ziel: () => 'x',
          code: p => `let x = ${p.x}\nif (x > ${p.g}) {\n  x = x + ${p.d}\n}\nif (x > ${p.h}) {\n  x = x * ${p.m}\n}`,
          zahlen: [{ x: 4, g: 3, d: 2, h: 5, m: 2 }, { x: 2, g: 3, d: 2, h: 1, m: 3 }, { x: 5, g: 4, d: 1, h: 9, m: 2 }, { x: 8, g: 4, d: 3, h: 10, m: 2 }],
          falsch: p => {
            const a = p.x > p.g, n = a ? p.x + p.d : p.x, b = n > p.h, r = b ? n * p.m : n, q = p.x + p.d
            return [b ? [n, 5, `Jedes \`if\` fragt neu. ${n} > ${p.h} stimmt, also läuft auch die zweite Klammer.`] : [n * p.m, 5, `${n} > ${p.h} stimmt nicht. Die zweite Klammer wird übersprungen.`],
              a ? [p.x * p.m, 5, `Zeile 5 fragt nicht mehr nach der ${p.x}. Inzwischen steht ${n} in \`x\`.`] : [q > p.h ? q * p.m : q, 2, `${p.x} > ${p.g} stimmt nicht. Die erste Klammer wird übersprungen.`],
              [p.x, a ? 2 : 5, a ? `${p.x} > ${p.g} stimmt. Gleich die erste Klammer ändert \`x\`.` : `${n} > ${p.h} stimmt. Die zweite Klammer ändert \`x\`.`],
              [r + p.m, 6, `\`*\` heißt mal, nicht plus.`]]
          },
          merke: 'Jedes `if` fragt neu, und zwar mit dem Wert, der in diesem Moment drinsteht.'
        }
      ]
    },
    // ------------------------------------------------------------------ Band 2
    {
      id: 'karussell', titel: 'Das Karussell', thema: 'Schleifen', wort: 'for', ort: 'Jahrmarkt, letzte Fahrt',
      wozu: 'Computer sind gut darin, dasselbe noch einmal zu tun. Eine Runde, noch eine Runde.',
      frage: n => `Was steht am Ende in \`${n}\`?`,
      echt: {
        titel: 'So wirft Soul Watch Konfetti', datei: 'index.html',
        zeilen: ['for(let i=0;i<42;i++){', '  const s=document.createElement("span");', '  // … Farbe, Drehung und Tempo auswürfeln', '}'],
        text: 'Gibst du volle zehn Punkte, laufen diese 42 Runden. Jede baut einen Schnipsel. `i` geht dabei von 0 bis 41, denn bei 42 stimmt `i<42` nicht mehr.'
      },
      satz: {
        let: s => `Vor der Fahrt steht ${s.name} auf ${z(s.wert)}.`,
        runde: s => s.ja ? (s.nr === 1 ? `${s.name} fängt bei ${z(s.wert)} an. ${s.rechnung.text} stimmt, also los.` : `${s.name} ist jetzt ${z(s.wert)}. ${s.rechnung.text} stimmt, noch eine Runde.`)
          : s.nr === 1 ? `${s.name} fängt bei ${z(s.wert)} an. ${s.rechnung.text} stimmt nicht. Es gibt keine einzige Runde.` : `${s.name} ist jetzt ${z(s.wert)}. ${s.rechnung.text} stimmt nicht mehr. Das Karussell hält an.`,
        '=': s => rechnet(s) ? `${s.rechnung.text} ist ${z(s.wert)}. Das steht jetzt in ${s.name}.` : `In ${s.name} steht jetzt ${z(s.wert)}.`,
        endlos: () => 'Diese Bedingung stimmt immer. Das Karussell würde nie anhalten, darum zieht der Rekorder hier den Stecker.',
        fertig: s => `Fahrt vorbei. In ${s.name} steht ${z(s.wert)}.`
      },
      abende: [
        {
          titel: 'Noch eine Runde', ziel: () => 'fahrten',
          code: p => `let fahrten = 0\nfor (let i = 1; i <= ${p.n}; i++) {\n  fahrten = fahrten + 1\n}`,
          zahlen: [{ n: 3 }, { n: 5 }, { n: 2 }, { n: 4 }],
          falsch: p => [[p.n + 1, 2, `Bei i = ${p.n + 1} stimmt ${p.n + 1} <= ${p.n} nicht mehr. Diese Runde gibt es nicht.`],
            [1, 2, `Zeile 3 steht nur einmal da. Sie läuft aber bei jeder Runde, also ${p.n}-mal.`],
            [0, 3, 'Die 0 ist nur der Anfang. Jede Runde kommt 1 dazu.']],
          merke: '`for` heißt: dieselben Zeilen noch einmal, solange die Frage in der Mitte stimmt.'
        },
        {
          titel: 'Zusammenzählen', ziel: () => 'summe',
          code: p => `let summe = 0\nfor (let i = 1; i <= ${p.n}; i++) {\n  summe = summe + i\n}`,
          zahlen: [{ n: 4 }, { n: 3 }, { n: 5 }, { n: 6 }],
          falsch: p => {
            const s = n => n * (n + 1) / 2, kette = Array.from({ length: p.n }, (_, i) => i + 1).join(' + ')
            return [[p.n, 3, `Dazu kommt nicht jedes Mal 1, sondern \`i\`. Das sind ${kette}.`],
              [s(p.n - 1), 2, `Die letzte Runde fehlt. Bei i = ${p.n} stimmt ${p.n} <= ${p.n} noch.`],
              [s(p.n + 1), 2, `Eine Runde zu viel. ${p.n + 1} <= ${p.n} stimmt nicht mehr.`],
              [0, 3, 'Die 0 ist nur der Anfang. Jede Runde kommt etwas dazu.']]
          },
          merke: '`i` ist der Rundenzähler. In der Schleife darfst du damit rechnen.'
        },
        {
          titel: 'Ab null zählen', ziel: () => 'letzte',
          code: p => `let letzte = 9\nfor (let i = 0; i < ${p.n}; i++) {\n  letzte = i\n}`,
          zahlen: [{ n: 4 }, { n: 3 }, { n: 6 }, { n: 5 }],
          falsch: p => [[p.n, 2, `Bei i = ${p.n} stimmt ${p.n} < ${p.n} nicht. Zeile 3 läuft dann nicht mehr.`],
            [0, 3, 'Das ist die erste Runde. Danach ersetzt jede Runde den Wert.'],
            [p.n * (p.n - 1) / 2, 3, '`=` ersetzt den alten Wert. Zusammengezählt wird hier nichts.'],
            [9, 1, `Die 9 ist gleich nach der ersten Runde weg.`]],
          merke: 'Von 0 bis `< 4` sind es vier Runden: 0, 1, 2, 3. So zählen fast alle Programme.'
        },
        {
          titel: 'Immer mehr', ziel: () => 'x',
          code: p => `let x = ${p.a}\nfor (let i = 1; i <= ${p.n}; i++) {\n  x = x * ${p.m}\n}`,
          zahlen: [{ a: 1, n: 4, m: 2 }, { a: 3, n: 3, m: 2 }, { a: 1, n: 3, m: 3 }, { a: 5, n: 2, m: 2 }],
          falsch: p => [[p.a * p.m ** (p.n - 1), 2, `Das ist der Stand nach ${p.n - 1} ${p.n === 2 ? 'Runde' : 'Runden'}. \`i <= ${p.n}\` lässt noch eine zu.`],
            [p.a + p.m * p.n, 3, `\`*\` heißt mal. Es kommen nicht jedes Mal ${p.m} dazu.`],
            [p.a * p.m * p.n, 3, `Jede Runde rechnet mit dem Ergebnis der Runde davor, nicht mit der ${p.a} vom Anfang.`],
            [p.a * p.m, 2, 'So steht es nach der ersten Runde. Danach geht es weiter.'], [p.a, 3, `Bei ${p.a} bleibt es nicht. Jede Runde ändert \`x\`.`]],
          merke: 'Jede Runde arbeitet mit dem weiter, was die Runde davor übrig gelassen hat.'
        }
      ]
    },
    // ------------------------------------------------------------------ Band 3
    {
      id: 'waffeleisen', titel: 'Das Waffeleisen', thema: 'Funktionen', wort: 'function', ort: 'Waffelstand, erster Schnee',
      wozu: 'Ein Rezept einmal aufschreiben und dann so oft backen, wie du willst.',
      frage: n => `Was steht am Ende in \`${n}\`?`,
      echt: {
        titel: 'So rechnet Soul Watch dein nächstes Level aus', datei: 'index.html',
        zeilen: ['const lvlNeed=L=>100+50*(L-1)'],
        text: 'Auch das ist eine Funktion, nur kürzer geschrieben: Der Pfeil `=>` ersetzt `function` und `return`. Hinein kommt dein Level, heraus kommt, wie viele Punkte das nächste kostet. `lvlNeed(10)` ergibt 550.'
      },
      satz: {
        function: s => `Das Rezept ${s.fn} wird nur aufgeschrieben. Gebacken wird noch nichts.`,
        ruf: s => s.zutaten.length === 1 ? `${s.fn} wird aufgerufen. Die ${z(s.zutaten[0].wert)} kommt als ${s.zutaten[0].name} ins Eisen.` : `${s.fn} wird aufgerufen. ${s.zutaten.map((q, i) => `${i ? 'die' : 'Die'} ${z(q.wert)} wird ${q.name}`).join(', ')}.`,
        return: s => `return holt das Ergebnis heraus: ${s.rechnung.text}${rechnet(s) ? ` ist ${z(s.wert)}` : ''}.`,
        verpufft: s => `Gerechnet wird schon: ${s.rechnung.text} ist ${z(s.wert)}. Aber niemand holt das Ergebnis heraus.`,
        leer: () => 'Hier ist das Rezept zu Ende, und es gab kein return. Das Eisen ist leer.',
        let: s => s.wert === undefined ? `In ${s.name} landet undefined. Das heißt: Hier ist nichts.` : `Was herauskam, landet in ${s.name}: ${z(s.wert)}.`,
        fertig: s => s.wert === undefined ? `${s.name} ist undefined.` : `In ${s.name} steht ${z(s.wert)}.`
      },
      abende: [
        {
          titel: 'Ein Rezept', ziel: () => 'x',
          code: p => `function ${p.f}(n) {\n  return n * ${p.m}\n}\nlet x = ${p.f}(${p.a})`,
          zahlen: [{ f: 'doppelt', m: 2, a: 4 }, { f: 'dreifach', m: 3, a: 5 }, { f: 'doppelt', m: 2, a: 9 }, { f: 'dreifach', m: 3, a: 6 }],
          falsch: p => [[p.a, 4, '`x` bekommt nicht, was ins Eisen geht, sondern was herauskommt.'],
            [p.a + p.m, 2, `\`*\` heißt mal: ${p.a} * ${p.m}, nicht ${p.a} + ${p.m}.`],
            [p.m, 2, `Die ${p.m} gehört zum Rezept. Heraus kommt \`n * ${p.m}\`, und \`n\` ist hier ${p.a}.`]],
          merke: 'Eine Funktion ist ein Gerät mit Namen. Vorne kommt etwas hinein, `return` holt etwas heraus.'
        },
        {
          titel: 'Zweimal backen', ziel: () => 'x',
          code: p => `function ${p.f}(n) {\n  return n * ${p.m}\n}\nlet x = ${p.f}(${p.f}(${p.a}))`,
          zahlen: [{ f: 'doppelt', m: 2, a: 3 }, { f: 'dreifach', m: 3, a: 2 }, { f: 'doppelt', m: 2, a: 5 }, { f: 'dreifach', m: 3, a: 1 }],
          falsch: p => [[p.a * p.m, 4, `Das ist erst die innere Waffel. Die ${p.a * p.m} kommt noch einmal ins Eisen.`],
            [p.a * p.m + p.m, 2, `Auch beim zweiten Mal gilt das ganze Rezept: mal ${p.m}, nicht plus ${p.m}.`],
            [p.a, 4, `Die ${p.a} geht hinein. Heraus kommt etwas anderes, und das sogar zweimal.`],
            [p.a * p.m ** 3, 4, 'So oft wird nicht gebacken. Der Name steht zweimal da, also läuft das Rezept zweimal.']],
          merke: 'Was innen steht, ist zuerst dran. Was herauskommt, darf gleich wieder hinein.'
        },
        {
          titel: 'Zwei Zutaten', ziel: () => 'x',
          code: p => `function preis(stueck, sahne) {\n  return stueck * ${p.k} + sahne\n}\nlet x = preis(${p.a}, ${p.b})`,
          zahlen: [{ a: 2, b: 1, k: 3 }, { a: 4, b: 2, k: 2 }, { a: 2, b: 3, k: 4 }, { a: 5, b: 1, k: 3 }],
          falsch: p => [[p.b * p.k + p.a, 1, `Die Reihenfolge zählt. Die ${p.a} kommt zuerst, also wird sie \`stueck\`. Die ${p.b} wird \`sahne\`.`],
            [p.a * (p.k + p.b), 2, `Punkt vor Strich gilt auch hier: erst \`stueck * ${p.k}\`, dann \`+ sahne\`.`],
            [p.a * p.k, 2, `Da fehlt noch die Sahne: \`+ sahne\`, also + ${p.b}.`],
            [p.a + p.b, 2, `Die ${p.k} aus dem Rezept fehlt: \`stueck * ${p.k}\`.`]],
          merke: 'Zutaten werden der Reihe nach verteilt: der erste Wert für den ersten Namen.'
        },
        {
          titel: 'Das vergessene Wort', ziel: () => 'x',
          code: p => `function doppelt(n) {\n  ${p.r ? 'return ' : ''}n * 2\n}\nlet x = doppelt(${p.a})`,
          zahlen: [{ a: 4, r: false }, { a: 6, r: true }, { a: 9, r: false }, { a: 7, r: true }],
          falsch: p => p.r
            ? [[undefined, 2, 'Diesmal steht `return` davor. Also kommt etwas heraus.'], [p.a, 4, '`x` bekommt nicht, was hineingeht, sondern was herauskommt.'], [0, 2, `0 wäre auch ein Ergebnis, aber nicht dieses: ${p.a} * 2.`]]
            : [[p.a * 2, 2, `Ausgerechnet wird die ${p.a * 2} schon. Aber ohne \`return\` holt sie niemand heraus.`], [p.a, 4, `Auch die ${p.a} kommt nicht zurück. Heraus kommt nur, was hinter \`return\` steht.`], [0, 3, 'Nichts ist nicht 0. JavaScript hat dafür ein eigenes Wort: `undefined`.']],
          merke: 'Ohne `return` kommt nichts heraus. JavaScript sagt dann `undefined`.'
        }
      ]
    },
    // ------------------------------------------------------------------ Band 4
    {
      id: 'aufzug', titel: 'Der Aufzug', thema: 'Listen', wort: '[ ]', ort: 'Hochhaus, die Lichter gehen an',
      wozu: 'Viele Werte unter einem Namen. Jeder wohnt in seinem Stockwerk, unten ist Nummer 0.',
      frage: n => `Was leuchtet am Ende für \`${n}\` auf dem Dach?`,
      echt: {
        titel: 'So findet Soul Watch den richtigen Monat', datei: 'index.html',
        zeilen: ['const MON=["Jan","Feb","Mär",', '           "Apr","Mai","Jun",', '           "Jul","Aug","Sep",', '           "Okt","Nov","Dez"];', '// … und unter jedem Balken der Statistik:', 'MON[d.getMonth()]'],
        text: 'Der Kalender in JavaScript zählt wie der Aufzug ab null: `getMonth()` liefert im Januar die 0 und im Dezember die 11. Darum trifft `MON[d.getMonth()]` ohne Umrechnen den richtigen Namen.'
      },
      satz: {
        let: s => {
          if (Array.isArray(s.wert)) return `Ein Haus mit ${s.wert.length} ${s.wert.length === 1 ? 'Stockwerk' : 'Stockwerken'}. Unten ist Nummer 0, ganz oben Nummer ${s.wert.length - 1}.`
          const l = s.rechnung.liest, f = l.filter(q => q.nr !== undefined), g = l.find(q => q.laenge)
          if (f.length === 1 && !s.rechnung.op) {
            const q = f[0], vor = g ? `Es sind ${g.wert} Stockwerke, minus 1 ist ${q.nr}. ` : ''
            return q.wert === undefined ? `${vor}Nummer ${z(q.nr)} gibt es nicht. Der Aufzug bringt undefined mit.` : `${vor}Der Aufzug fährt zu Nummer ${q.nr}. Dort wohnt die ${z(q.wert)}.`
          }
          if (f.length > 1) return `${f.map((q, i) => `${i ? 'in' : 'In'} Nummer ${q.nr}${i ? '' : ' wohnt'} ${q.wert === undefined ? 'niemand' : 'die ' + z(q.wert)}`).join(', ')}. ${s.rechnung.text} ist ${z(s.wert)}.`
          if (g) return `length zählt die Stockwerke: ${z(s.wert)}.`
          return `In ${s.name} steht ${z(s.wert)}.`
        },
        '=': s => s.nr !== undefined ? `In Nummer ${s.nr} zieht ${s.alt === undefined ? 'zum ersten Mal jemand ein: die ' + z(s.wert) : `die ${z(s.alt)} aus und die ${z(s.wert)} ein`}.` : `In ${s.name} steht jetzt ${z(s.wert)}.`,
        push: s => `push baut oben an. In der neuen Nummer ${s.nr} wohnt die ${z(s.wert)}.`,
        fertig: s => s.wert === undefined ? `Auf dem Dach steht undefined. Das heißt: Dort war nichts.` : `Auf dem Dach leuchtet ${s.name}: ${z(s.wert)}.`
      },
      abende: [
        {
          titel: 'Unten ist null', ziel: () => 'x',
          code: p => `let haus = [${p.l.join(', ')}]\nlet x = haus[${p.i}]`,
          zahlen: [{ l: [5, 8, 2, 9], i: 0 }, { l: [3, 7, 1, 6], i: 2 }, { l: [4, 9, 6, 8], i: 1 }, { l: [7, 2, 8, 5], i: 3 }],
          falsch: p => {
            const { l, i } = p, n = i ? i - 1 : i + 1, o = [3, 0, 1, 2].find(k => k !== i && k !== n)
            return [[l[n], 2, `Die ${l[n]} wohnt in Nummer ${n}. Gezählt wird ab 0, wie beim Erdgeschoss.`],
              [i, 2, `${i} ist nur die Nummer vom Stockwerk. Gefragt ist, wer dort wohnt.`],
              [l[o], 2, `Die ${l[o]} wohnt in Nummer ${o}. In der Klammer steht aber ${i}.`],
              [summe(l), 1, 'Zusammengezählt wird nichts. Die eckige Klammer holt genau einen Wert.']]
          },
          merke: 'Listen zählen ab 0. Der erste Eintrag ist `haus[0]`. Darum fängt auch dieser Kurs mit Band 0 an.'
        },
        {
          titel: 'Umzug', ziel: () => 'x',
          code: p => `let haus = [${p.l.join(', ')}]\nhaus[${p.i}] = ${p.n}\nlet x = haus[${p.i}] + haus[${p.j}]`,
          zahlen: [{ l: [5, 8, 2, 9], i: 1, n: 6, j: 2 }, { l: [3, 1, 7, 4], i: 2, n: 5, j: 3 }, { l: [6, 2, 9, 1], i: 0, n: 4, j: 2 }, { l: [2, 7, 3, 8], i: 3, n: 1, j: 1 }],
          falsch: p => [[p.l[p.i] + p.l[p.j], 2, `In \`haus[${p.i}]\` wohnt seit Zeile 2 die ${p.n}. Die ${p.l[p.i]} ist ausgezogen.`],
            [p.i + p.j, 3, `${p.i} und ${p.j} sind nur die Nummern. Zusammengezählt werden die Bewohner.`],
            [p.n + (p.j ? p.l[p.j - 1] === p.l[p.i] && p.j - 1 === p.i ? p.n : p.l[p.j - 1] : 0), 3, `\`haus[${p.j}]\` ist die Nummer ${p.j}, gezählt ab 0. Dort wohnt die ${p.l[p.j]}.`],
            [p.n, 3, `Da fehlt noch \`haus[${p.j}]\`, also die ${p.l[p.j]}.`]],
          merke: 'Jedes Fach einer Liste ist selbst eine Schublade. Du kannst es einzeln lesen und einzeln überschreiben.'
        },
        {
          titel: 'Wie viele?', ziel: () => 'x',
          code: p => `let haus = [${p.l.join(', ')}]\nlet x = haus.length`,
          zahlen: [{ l: [5, 8, 2, 9] }, { l: [7, 1, 6] }, { l: [3, 9, 4, 8, 6] }, { l: [6, 9] }],
          falsch: p => [[p.l.length - 1, 2, `${p.l.length - 1} ist die oberste Nummer. Weil unten 0 ist, sind es ${p.l.length} Stockwerke.`],
            [summe(p.l), 2, '`length` zählt, wie viele es sind. Die Werte selbst sind ihm egal.'],
            [p.l[p.l.length - 1], 2, `Die ${p.l[p.l.length - 1]} wohnt ganz oben. \`length\` fragt nur, wie viele Stockwerke es gibt.`],
            [p.l[0], 2, `Die ${p.l[0]} wohnt unten. \`length\` fragt nur, wie viele Stockwerke es gibt.`]],
          merke: '`haus.length` sagt, wie viele drin sind. Die letzte Nummer ist immer eins kleiner.'
        },
        {
          titel: 'Oben anbauen', ziel: () => 'x',
          code: p => `let haus = [${p.l.join(', ')}]\nhaus.push(${p.n})\nlet x = haus[haus.length - 1]`,
          zahlen: [{ l: [5, 8, 2], n: 7 }, { l: [4, 6], n: 9 }, { l: [3, 1, 9], n: 6 }, { l: [2, 8, 5, 1], n: 7 }],
          falsch: p => [[p.l[p.l.length - 1], 2, `\`push\` hat oben angebaut. Ganz oben wohnt jetzt die ${p.n}.`],
            [p.l.length, 3, `${p.l.length} ist die Nummer ganz oben. Gefragt ist, wer dort wohnt.`],
            [undefined, 3, `\`haus[${p.l.length + 1}]\` gäbe es wirklich nicht. Aber hier steht \`- 1\`, und Nummer ${p.l.length} gibt es.`],
            [p.n - 1, 3, 'Die 1 wird von der Nummer abgezogen, nicht vom Wert.']],
          merke: '`haus[haus.length - 1]` ist immer der letzte Eintrag, egal wie lang die Liste gerade ist.'
        }
      ]
    }
  ]

  // Ein fertiger Abend mit Zahlen: Code, Band, richtige Antwort und drei falsche mit Erklärung
  AK.abend = (band, nr, satz = 0) => {
    const b = AK.kurs[band], a = b.abende[nr], p = a.zahlen[satz % a.zahlen.length], ziel = a.ziel(p), code = a.code(p), lauf = AK.spiele(code, ziel)
    const gesehen = new Set([z(lauf.wert)]), falsch = []
    for (const [wert, zeile, warum] of a.falsch(p)) { const k = z(wert); if (falsch.length < 3 && !gesehen.has(k)) { gesehen.add(k); falsch.push({ wert, zeile, warum }) } }
    const karten = [{ wert: lauf.wert, richtig: true }, ...falsch].sort((x, y) => (x.wert === undefined) - (y.wert === undefined) || x.wert - y.wert)
    return { band, nr, satz: satz % a.zahlen.length, b, a, p, ziel, code, lauf, karten, frage: b.frage(ziel) }
  }
  // Untertitel zu einem Schritt
  AK.untertitel = (b, s) => s.satz || (b.satz[s.art] ? b.satz[s.art](s) : s.art === 'fertig' ? `In ${s.name} steht ${z(s.wert)}.` : s.name ? `In ${s.name} steht ${z(s.wert)}.` : '')
  if (typeof module !== 'undefined') module.exports = AK
})()
