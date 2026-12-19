// Baut watchgoat/folgen.js aus dem Soul-Watch-Katalog (katalog.js) + Staffeln/Folgen (AniList, TVmaze) + deutschen Titeln (TMDB).
// Aufruf (im Repo-Ordner): node werkzeug/watchgoat-folgen.js   → schreibt watchgoat/folgen.js. Rohdaten landen zwischengespeichert in $TMPDIR/watchgoat-roh.
const fs = require("fs"), vm = require("vm"), path = require("path");
const REPO = path.join(__dirname, "..");
const ROH = path.join(require("os").tmpdir(), "watchgoat-roh"); fs.mkdirSync(ROH, { recursive: true });
const src = fs.readFileSync(path.join(REPO, "katalog.js"), "utf8");
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(src.replace(/^const /gm, "var "), ctx);
const KEY = (fs.readFileSync(path.join(REPO, "index.html"), "utf8").match(/TMDB_KEY\s*=\s*"([^"]+)"/) || [])[1];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, opt, cacheName) {
  const f = path.join(ROH, cacheName + ".json");
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url, opt);
    if (r.status === 429) { await sleep(4000 * (i + 1)); continue; }
    if (!r.ok) throw Error(r.status + " " + url.replace(/api_key=[^&]+/, "api_key=…"));
    const j = await r.json(); fs.writeFileSync(f, JSON.stringify(j)); await sleep(350); return j;
  }
  throw Error("rate " + url);
}
const tmdb = (p, name) => get("https://api.themoviedb.org/3/" + p + (p.includes("?") ? "&" : "?") + "api_key=" + KEY, {}, "tmdb-" + name);
const AQ = "id format status episodes title{romaji english} startDate{year month day} relations{edges{relationType node{id type format title{romaji english}}}}";
const alNode = id => get("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": "watchlist-builder/1.0" },
  body: JSON.stringify({ query: `query($i:Int){Media(id:$i){${AQ}}}`, variables: { i: id } }) }, "al-" + id).then(j => j.data.Media);
const TVF = ["TV", "TV_SHORT", "ONA"];
const relOf = (m, t) => { const e = ((m.relations || {}).edges || []).filter(x => x.relationType === t && x.node.type === "ANIME"); return (e.find(x => TVF.includes(x.node.format)) || e[0] || {}).node; };

// Anime-Staffeln genau wie Soul Watch (seaWork): AniList-Fortsetzungen, nur TV/TV_SHORT/ONA.
async function alSeasons(al) {
  let m = await alNode(al); const out = [], seen = new Set();
  for (let i = 0; i < 15; i++) { const p = relOf(m, "PREQUEL"); if (!p || !TVF.includes(p.format)) break; m = await alNode(p.id); }
  for (let i = 0; m && i < 30 && !seen.has(m.id); i++) {
    seen.add(m.id);
    if (TVF.includes(m.format) && m.status !== "NOT_YET_RELEASED") out.push({ name: m.title.english || m.title.romaji, n: m.episodes || 0, y: (m.startDate || {}).year });
    const q = relOf(m, "SEQUEL"); m = q ? await alNode(q.id) : null;
  }
  return out;
}
// Deutsche Titel aller regulären TMDB-Folgen in Sendereihenfolge (ohne Staffel 0).
async function tmdbFlat(tv, name) {
  const show = await tmdb(`tv/${tv}?language=de-DE`, name);
  const all = [];
  for (const s of show.seasons.filter(s => s.season_number > 0).sort((a, b) => a.season_number - b.season_number)) {
    const d = await tmdb(`tv/${tv}/season/${s.season_number}?language=de-DE`, name + "-s" + s.season_number);
    for (const e of d.episodes) all.push({ s: e.season_number, e: e.episode_number, t: e.name, d: e.air_date, en: null });
  }
  return all;
}
const generic = t => !t || /^(Folge|Episode|Épisode)\s*\d+$/i.test(t.trim());

const TITEL = [
  { id: "fmab", k: "anime", tv: 31911 },
  { id: "monster", k: "anime", tv: 30981 },
  { id: "pp", k: "anime", tv: 43865 },
  { id: "edge", k: "anime", tv: 105248 },
  { id: "berserk", k: "anime", tv: 35935 },
  { id: "pingpong", k: "anime", tv: 60811 },
  { id: "tt0903747", k: "serie", tv: 1396 },
  { id: "tt5753856", k: "serie", tv: 70523 },
  { id: "tt4574334", k: "serie", tv: 66732 },
  { id: "lotr", k: "film", parts: ["tt0120737", "tt0167261", "tt0167260"] },
];

(async () => {
  const OUT = {};
  for (const T of TITEL) {
    const o = { id: T.id, k: T.k };
    if (T.k === "anime") {
      const [al, y, r, cov, lang, yt, desc] = ctx.AMETA[T.id].split("|");
      Object.assign(o, { al: +al, y: +y, r, desc });
      const seasons = await alSeasons(+al);
      const flat = await tmdbFlat(T.tv, T.id);
      const show = await tmdb(`tv/${T.tv}?language=de-DE`, T.id);
      o.tmdbName = show.name; o.tmdbOrig = show.original_name;
      let i = 0;
      o.seasons = seasons.map(s => ({ name: s.name, y: s.y, eps: Array.from({ length: s.n }, () => { const f = flat[i++] || {}; return [generic(f.t) ? "" : f.t, f.d || ""]; }) }));
      o.check = { anilist: seasons.map(s => s.n), tmdb: flat.length };
    } else if (T.k === "serie") {
      const row = ctx.SERIES.find(x => x.startsWith(T.id + "|")).split("|");
      const [id, name, orig, y, r, v, fsk, cov, t, gl, plot, dew, tvm] = row;
      Object.assign(o, { name, y: +y, r, plot, tvm: +tvm });
      const j = await get(`https://api.tvmaze.com/shows/${tvm}?embed[]=seasons&embed[]=episodes`, {}, "tvm-" + tvm);
      const now = new Date().toISOString().slice(0, 10);
      const aired = j._embedded.seasons.filter(x => x.premiereDate && x.premiereDate <= now);
      const de = {};
      for (const s of aired) {
        const d = await tmdb(`tv/${T.tv}/season/${s.number}?language=de-DE`, T.id + "-s" + s.number).catch(() => ({ episodes: [] }));
        for (const e of d.episodes) de[s.number + ":" + e.episode_number] = e.name;
      }
      o.seasons = aired.map(s => ({ name: "Staffel " + s.number, y: +s.premiereDate.slice(0, 4),
        eps: j._embedded.episodes.filter(e => e.season === s.number && e.number != null && e.airdate && e.airdate <= now).sort((a, b) => a.number - b.number)
          .map(e => { const t = de[s.number + ":" + e.number]; return [generic(t) ? String(e.name || "") : t, e.airdate]; }) }));
      o.check = { tvmaze: o.seasons.map(s => s.eps.length) };
    } else {
      o.parts = T.parts.map(id => { const [, name, orig, y, r, v, fsk, cov, t, gl, plot] = ctx.FILMS.find(x => x.startsWith(id + "|")).split("|"); return { id, name, orig, y: +y, r, plot }; });
      o.seasons = [{ name: "Trilogie", y: 2001, eps: o.parts.map(p => [p.name.replace(/^Der Herr der Ringe: /, ""), String(p.y)]) }];
    }
    OUT[T.id] = o;
    console.log(T.id, JSON.stringify(o.check || o.parts.map(p => p.name)), o.tmdbName || o.name || "");
  }
  schreiben(OUT);
})().catch(e => { console.error(e.message); process.exit(1); });

// Kurzfassung der Beschreibung: höchstens zwei Sätze bzw. 300 Zeichen.
function kurz(t) {
  t = String(t || "").replace(/\s+/g, " ").trim();
  const s = t.match(/[^.!?]+[.!?]+/g) || [t];
  let out = "";
  for (const x of s) { if ((out + x).length > 300 && out) break; out += x; }
  return out.trim();
}
function schreiben(OUT) {
  const D = {};
  for (const id in OUT) {
    const o = OUT[id];
    D[id] = { k: o.k, y: o.y || (o.parts && o.parts[0].y), r: o.r || (o.parts && o.parts[0].r), text: kurz(o.desc || o.plot || (o.parts && o.parts[0].plot)),
      ids: o.parts ? o.parts.map(p => p.id) : undefined,
      staffeln: o.seasons.map(s => [s.name, s.y, s.eps.map(e => [e[0], e[1]])]) };
  }
  const js = "// WatchGoat · Folgen der 10 Titel. Erzeugt von werkzeug/watchgoat-folgen.js aus dem Soul-Watch-Katalog (katalog.js),\n" +
    "// Staffeln wie in Soul Watch (Animes: AniList-Fortsetzungen, Serien: TVmaze), deutsche Folgentitel von TMDB. Nicht von Hand ändern.\n" +
    "window.WG_FOLGEN=" + JSON.stringify(D) + ";\n";
  fs.writeFileSync(path.join(REPO, "watchgoat", "folgen.js"), js);
  console.log("watchgoat/folgen.js", js.length, "Zeichen");
}
