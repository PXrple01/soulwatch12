// Abendkurs · 3D-Bühne (WebGL2), Schwester der WatchGoat-Werkstatt in watchgoat/gl.js
// Neu hier: Die Leinwand liegt über dem ganzen Panorama und benutzt genau dieselbe Kamera wie Blender beim Malen.
// Darum stehen die Requisiten wirklich auf dem Tresen, dem Pult oder dem Pflaster und werfen dort Schatten.
// Modelle melden sich mit AK.modell(id, { buehne, licht, bauen }) an; bauen(k) liefert { lade(lauf), bild(x, uhr, neugier) }.
// x ist die Stelle auf dem Band: 2.4 heißt, Schritt 2 ist zu 40 % gelaufen. Darum geht auch Zurückspulen.
;(() => {
  'use strict'
  const AK = globalThis.AK = globalThis.AK || {}
  const { sin, cos, PI, min, max, abs, hypot, floor } = Math
  const TAU = PI * 2

  // ---------- Matrizen (4×4, Spalten zuerst) ----------
  const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  function mal(a, b) {
    const o = new Array(16)
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
    return o
  }
  const T = (x = 0, y = 0, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
  const S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]
  const RX = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] }
  const RY = a => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] }
  const RZ = a => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }
  const X = (...m) => m.reduce(mal)
  const auf = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]
  function nmat(m) {
    const [a, b, c, , d, e, f, , g, h, i] = m
    const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, t = a * A + b * B + c * C || 1e-9
    return [A / t, B / t, C / t, (c * h - b * i) / t, (a * i - c * g) / t, (b * g - a * h) / t, (b * f - c * e) / t, (c * d - a * f) / t, (a * e - b * d) / t]
  }
  const norm = v => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
  const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  function blick(eye, at, up = [0, 1, 0]) {
    const z = norm(minus(eye, at)), x = norm(kreuz(up, z)), y = kreuz(z, x)
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punkt(x, eye), -punkt(y, eye), -punkt(z, eye), 1]
  }

  // ---------- kleine Helfer für Bewegung ----------
  const klemm = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x
  const sanft = x => { x = klemm(x); return x * x * (3 - 2 * x) }
  const teil = (x, a, b) => sanft((x - a) / (b - a))          // 0 vor a, 1 nach b, dazwischen weich
  const misch = (a, b, t) => a + (b - a) * t
  const wippe = x => { x = klemm(x); return 1 - (1 - x) ** 3 * cos(x * PI * 2.2) } // kommt an und federt kurz nach
  const fall = x => { x = klemm(x); return x < .72 ? (x / .72) ** 2 : 1 - .09 * sin((x - .72) / .28 * PI) } // fällt und hüpft einmal
  const lin = h => typeof h !== 'string' ? h : [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })

  // ---------- Geometrie-Baukasten ----------
  // Ein Eckpunkt: Ort 3, Normale 3, Farbe 3, Bildkoordinate 2, Stoff 4 (rau, metall, licht, Merkmale)
  // Merkmale: 1 Bild, 2 Bild mit Durchsicht, 4 Holz längs x, 8 Holz längs y, 16 Holz längs z, 32 Relief aus dem Bild, 64 glatt gemalt
  const HOLZ = { x: 4, y: 8, z: 16 }
  class Geo {
    constructor() { this.v = []; this.an() }
    an(m) { this.m = m || I(); this.n = nmat(this.m); return this }
    stoff(s) {
      if (s._) return s._
      const m = (s.bild ? 1 : 0) | (s.durch ? 3 : 0) | (s.holz ? HOLZ[s.holz] : 0) | (s.relief ? 33 : 0) | (s.glatt ? 64 : 0)
      const _ = { c: lin(s.f || '#ffffff'), r: s.rau === undefined ? .6 : s.rau, m: s.metall || 0, l: s.licht || 0, k: m }
      Object.defineProperty(s, '_', { value: _ }); return _
    }
    p(P, N, s, uv) {
      const a = auf(this.m, P), n = this.n, q = norm([n[0] * N[0] + n[3] * N[1] + n[6] * N[2], n[1] * N[0] + n[4] * N[1] + n[7] * N[2], n[2] * N[0] + n[5] * N[1] + n[8] * N[2]])
      this.v.push(a[0], a[1], a[2], q[0], q[1], q[2], s.c[0], s.c[1], s.c[2], uv ? uv[0] : 0, uv ? uv[1] : 0, s.r, s.m, s.l, s.k)
    }
    viereck(a, b, c, d, stoff, uv, N) {
      const s = this.stoff(stoff), n = N || norm(kreuz(minus(b, a), minus(c, a))), u = uv || [[0, 1], [1, 1], [1, 0], [0, 0]], e = [a, b, c, d]
      for (const i of [0, 1, 2, 0, 2, 3]) this.p(e[i], n, s, u[i])
      return this
    }
    dreieck(a, b, c, stoff) { const s = this.stoff(stoff), n = norm(kreuz(minus(b, a), minus(c, a))); for (const e of [a, b, c]) this.p(e, n, s); return this }
    // Kasten mit gebrochenen Kanten; Ursprung in der Mitte, mit o.boden auf der Unterkante; o.vorn = anderer Stoff für die Vorderseite
    kiste(w, h, d, stoff, o = {}) {
      const f = o.fase === undefined ? min(w, h, d) * .06 : o.fase, x = w / 2, y = h / 2, z = d / 2, X1 = x - f, Y1 = y - f, Z1 = z - f, dy = o.boden ? y : 0
      const q = (x, y, z) => [x, y + dy, z], A = o.vorn || stoff
      this.viereck(q(-X1, -Y1, z), q(X1, -Y1, z), q(X1, Y1, z), q(-X1, Y1, z), A)
      this.viereck(q(X1, -Y1, -z), q(-X1, -Y1, -z), q(-X1, Y1, -z), q(X1, Y1, -z), o.hinten || stoff)
      this.viereck(q(x, -Y1, Z1), q(x, -Y1, -Z1), q(x, Y1, -Z1), q(x, Y1, Z1), stoff)
      this.viereck(q(-x, -Y1, -Z1), q(-x, -Y1, Z1), q(-x, Y1, Z1), q(-x, Y1, -Z1), stoff)
      this.viereck(q(-X1, y, Z1), q(X1, y, Z1), q(X1, y, -Z1), q(-X1, y, -Z1), o.oben || stoff)
      this.viereck(q(-X1, -y, -Z1), q(X1, -y, -Z1), q(X1, -y, Z1), q(-X1, -y, Z1), stoff)
      if (f) {
        const k = o.kante || stoff
        for (const s of [1, -1]) for (const t of [1, -1]) {
          const r = s * t > 0
          let a = [q(s * X1, t * y, Z1), q(s * x, t * Y1, Z1), q(s * x, t * Y1, -Z1), q(s * X1, t * y, -Z1)]; this.viereck(...(r ? a : a.reverse()), k, null, norm([s, t, 0]))
          a = [q(X1, s * y, t * Z1), q(X1, s * Y1, t * z), q(-X1, s * Y1, t * z), q(-X1, s * y, t * Z1)]; this.viereck(...(r ? a : a.reverse()), k, null, norm([0, s, t]))
          a = [q(s * x, -Y1, t * Z1), q(s * x, Y1, t * Z1), q(s * X1, Y1, t * z), q(s * X1, -Y1, t * z)]; this.viereck(...(r ? a : a.reverse()), k, null, norm([s, 0, t]))
          for (const u of [1, -1]) {
            const e = [q(s * x, t * Y1, u * Z1), q(s * X1, t * y, u * Z1), q(s * X1, t * Y1, u * z)]
            this.dreieck(...(s * t * u > 0 ? e : e.reverse()), k)
          }
        }
      }
      return this
    }
    // Drehkörper um die y-Achse aus einem Profil [[Radius, Höhe], …]
    dreh(prof, ecken, stoff, o = {}) {
      const s = this.stoff(stoff), a0 = o.von || 0, a1 = o.bis === undefined ? TAU : o.bis, P = (r, y, t) => [r * sin(t), y, r * cos(t)]
      const ab = prof.map((_, i) => { if (!i) return null; const [r0, y0] = prof[i - 1], [r1, y1] = prof[i], l = hypot(y1 - y0, r1 - r0) || 1; return [(y1 - y0) / l, (r0 - r1) / l] })
      const an = prof.map((_, i) => { const a = ab[i] || ab[i + 1], b = ab[i + 1] || ab[i], x = a[0] + b[0], y = a[1] + b[1], l = hypot(x, y) || 1; return [x / l, y / l] })
      for (let i = 1; i < prof.length; i++) {
        const [r0, y0] = prof[i - 1], [r1, y1] = prof[i], A = o.weich ? an[i - 1] : ab[i], B = o.weich ? an[i] : ab[i], n = prof.length - 1
        const st = o.stoffe ? this.stoff(o.stoffe[(i - 1) % o.stoffe.length] || stoff) : s
        for (let j = 0; j < ecken; j++) {
          const t0 = misch(a0, a1, j / ecken), t1 = misch(a0, a1, (j + 1) / ecken), tm = (t0 + t1) / 2, N = (k, t) => [k[0] * sin(t), k[1], k[0] * cos(t)], ta = o.kantig ? tm : t0, tb = o.kantig ? tm : t1
          const sj = o.streifen ? this.stoff(o.streifen[j % o.streifen.length]) : st
          const q = [[P(r0, y0, t0), N(A, ta), [j / ecken, 1 - (i - 1) / n]], [P(r0, y0, t1), N(A, tb), [(j + 1) / ecken, 1 - (i - 1) / n]], [P(r1, y1, t1), N(B, tb), [(j + 1) / ecken, 1 - i / n]], [P(r1, y1, t0), N(B, ta), [j / ecken, 1 - i / n]]]
          for (const k of [0, 1, 2, 0, 2, 3]) this.p(q[k][0], q[k][1], sj, q[k][2])
        }
      }
      return this
    }
    // Zylinder auf seiner Unterkante, mit leicht gebrochener Kante
    rund(r, h, ecken, stoff, o = {}) {
      const r2 = o.r2 === undefined ? r : o.r2, f = o.fase === undefined ? min(r, r2, h) * .08 : o.fase
      return this.dreh(f ? [[0, 0], [r - f, 0], [r, f], [r2, h - f], [r2 - f, h], [0, h]] : [[0, 0], [r, 0], [r2, h], [0, h]], ecken, stoff, o)
    }
    kugel(r, n, stoff, o = {}) { return this.dreh(Array.from({ length: n + 1 }, (_, i) => { const a = -PI / 2 + PI * i / n; return [r * cos(a), r * sin(a) * (o.sy || 1)] }), n * 2, stoff, { weich: true }) }
    ring(R, r, su, sv, stoff, o = {}) {
      const s = this.stoff(stoff), a0 = o.von || 0, a1 = o.bis === undefined ? TAU : o.bis
      for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) {
        const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const t = misch(a0, a1, a / su), p = -TAU * b / sv; return [[(R + r * cos(p)) * sin(t), r * sin(p), (R + r * cos(p)) * cos(t)], [cos(p) * sin(t), sin(p), cos(p) * cos(t)]] })
        for (const k of [0, 2, 1, 0, 3, 2]) this.p(q[k][0], q[k][1], s)
      }
      return this
    }
    rohr(weg, r, ecken, stoff, o = {}) {
      const s = this.stoff(stoff), n = weg.length
      const rg = weg.map((P, i) => {
        const t = norm(minus(weg[min(n - 1, i + 1)], weg[max(0, i - 1)])), u = norm(kreuz(t, abs(t[2]) > .95 ? [0, 1, 0] : [0, 0, 1])), w = kreuz(t, u)
        return Array.from({ length: ecken + 1 }, (_, j) => { const a = TAU * j / ecken, d = [0, 1, 2].map(k => u[k] * cos(a) + w[k] * sin(a)), R = typeof r === 'function' ? r(i / (n - 1)) : r; return [[P[0] + d[0] * R, P[1] + d[1] * R, P[2] + d[2] * R], d, [i / (n - 1), j / ecken]] })
      })
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < ecken; j++) { const q = [rg[i][j], rg[i][j + 1], rg[i + 1][j + 1], rg[i + 1][j]]; for (const k of [0, 1, 2, 0, 2, 3]) this.p(q[k][0], q[k][1], s, q[k][2]) }
      if (o.kappe !== false) for (const [i, z] of [[0, -1], [n - 1, 1]]) { const t = norm(minus(weg[min(n - 1, i + 1)], weg[max(0, i - 1)])).map(v => v * z); for (let j = 0; j < ecken; j++) for (const e of z > 0 ? [weg[i], rg[i][j][0], rg[i][j + 1][0]] : [weg[i], rg[i][j + 1][0], rg[i][j][0]]) this.p(e, t, s) }
      return this
    }
    // Fläche nach vorn (+z), auf Wunsch um die y-Achse gebogen (o.radius)
    flaeche(w, h, stoff, o = {}) {
      const s = this.stoff(stoff), n = o.n || 1, R = o.radius
      for (let i = 0; i < n; i++) {
        const P = (u, v) => { const x = (u - .5) * w, y = (.5 - v) * h; if (!R) return [[x, y, 0], [0, 0, 1]]; const a = x / R; return [[R * sin(a), y, R * cos(a)], [sin(a), 0, cos(a)]] }
        const q = [[i / n, 1], [(i + 1) / n, 1], [(i + 1) / n, 0], [i / n, 0]]
        for (const k of [0, 1, 2, 0, 2, 3]) { const [a, b] = P(...q[k]); this.p(a, b, s, q[k]) }
      }
      return this
    }
    // Scheibe nach oben (+y) oder vorn (+z) mit Bildkoordinaten
    scheibe(r, ecken, stoff, o = {}) {
      const s = this.stoff(stoff), P = o.vorn ? t => [r * cos(t), r * sin(t), 0] : t => [r * cos(t), 0, -r * sin(t)], N = o.vorn ? [0, 0, 1] : [0, 1, 0], U = t => [.5 + .5 * cos(t), .5 - .5 * sin(t)]
      for (let i = 0; i < ecken; i++) { const a = TAU * i / ecken, b = TAU * (i + 1) / ecken; this.p([0, 0, 0], N, s, [.5, .5]); this.p(P(a), N, s, U(a)); this.p(P(b), N, s, U(b)) }
      return this
    }
    // Umriss [[x, y], …] in der xy-Ebene, um d in z gezogen
    platte(poly, d, stoff, o = {}) {
      let fl = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; fl += a[0] * b[1] - b[0] * a[1] }
      if (fl < 0) poly = poly.slice().reverse()
      const s = this.stoff(stoff), z = d / 2, xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), uv = p => [(p[0] - x0) / (x1 - x0), (y1 - p[1]) / (y1 - y0)], V = o.vorn ? this.stoff(o.vorn) : s
      for (const [a, b, c] of ohren(poly)) { for (const i of [a, b, c]) this.p([...poly[i], z], [0, 0, 1], V, uv(poly[i])); for (const i of [a, c, b]) this.p([...poly[i], -z], [0, 0, -1], s, uv(poly[i])) }
      const r = o.rand ? this.stoff(o.rand) : s
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], n = norm([b[1] - a[1], a[0] - b[0], 0]), q = [[...a, -z], [...b, -z], [...b, z], [...a, z]]; for (const k of [0, 1, 2, 0, 2, 3]) this.p(q[k], n, r) }
      return this
    }
  }
  function ohren(poly) {
    const idx = poly.map((_, i) => i), aus = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    let wache = 0
    while (idx.length > 3 && wache++ < 4000) {
      let k = -1
      for (let i = 0; i < idx.length; i++) {
        const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length], a = poly[ia], b = poly[ib], c = poly[ic]
        if (cr(a, b, c) <= 1e-12 || idx.some(j => j !== ia && j !== ib && j !== ic && cr(a, b, poly[j]) >= 0 && cr(b, c, poly[j]) >= 0 && cr(c, a, poly[j]) >= 0)) continue
        aus.push([ia, ib, ic]); k = i; break
      }
      if (k < 0) break
      idx.splice(k, 1)
    }
    if (idx.length === 3) aus.push(idx.slice())
    return aus
  }
  const rundeck = (w, h, r, n = 5) => { const p = []; for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]]) for (let i = 0; i <= n; i++) { const t = (a + i / n) * PI / 2; p.push([cx + r * cos(t), cy + r * sin(t)]) } return p }

  // ---------- Shader ----------
  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec2 aT; layout(location=4) in vec4 aS;
layout(location=5) in vec4 aI; layout(location=6) in vec4 aJ;
uniform mat4 uVP,uM,uLP; uniform mat3 uNM; uniform vec4 uUV;
out vec3 vW,vN,vC,vO; out vec2 vT; out vec4 vS; out vec4 vL; out float vG;
void main(){
  vec3 p=aP*aI.w+aI.xyz; vec4 w=uM*vec4(p,1.);
  vW=w.xyz; vN=uNM*aN; vC=aC*aJ.rgb; vO=p; vT=uUV.xy+aT*uUV.zw; vS=aS; vG=aJ.a; vL=uLP*w; gl_Position=uVP*w;
}`
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW,vN,vC,vO; in vec2 vT; in vec4 vS; in vec4 vL; in float vG;
uniform sampler2D uBild; uniform sampler2DShadow uSch; uniform int uHat,uArt;
uniform vec3 uEye,uSonne,uSonneF,uHimmel,uBoden,uSchimmer; uniform vec4 uTon; uniform float uLicht,uSattFilm;
uniform vec3 uLP1,uLF1,uLP2,uLF2; uniform vec4 uFuss,uFuss2; uniform vec3 uCatch; uniform float uNass;
out vec4 o;
float h3(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .5*ns(p)+.3*ns(p*2.1+7.)+.2*ns(p*4.3+3.);}
float schatten(vec3 n){
  vec3 q=vL.xyz/vL.w*.5+.5; if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
  float b=mix(.0045,.0012,clamp(dot(n,uSonne),0.,1.)),s=0.; float e=1.35/float(textureSize(uSch,0).x);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSch,vec3(q.xy+vec2(i,j)*e,q.z-b));
  return s/9.;
}
vec3 film(vec3 x){x*=.9;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);x=clamp(x,0.,1.);x=mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));
  float l=dot(x,vec3(.3,.59,.11));x=l+(x-l)*1.1;x=(x-.5)*1.05+.5;return clamp(x+uSchimmer*pow(1.-clamp(l,0.,1.),2.),0.,1.);}
void main(){
  int k=int(vS.w+.5);
  if(uArt==2){ // unsichtbarer Boden: fängt nur Schatten
    vec2 d=vW.xz-uFuss.xy; float c=cos(uFuss2.x),s=sin(uFuss2.x); d=vec2(c*d.x-s*d.y,s*d.x+c*d.y);
    float r=uFuss2.y>.5?length(d/uFuss.zw)-1.:length(max(abs(d)-uFuss.zw,0.))/max(uFuss.z,uFuss.w);
    float nah=exp(-max(r,0.)*uFuss2.z)*uFuss2.w, f=1.-smoothstep(uCatch.x*.6,uCatch.x,length(vW.xz-uFuss.xy));
    float a=max(nah,(1.-schatten(vec3(0,1,0)))*uCatch.y*f); o=vec4(uSchimmer*a*.6,a*uCatch.z); return;
  }
  vec4 b=uHat==1?texture(uBild,vT):vec4(1.);
  if(uArt==3){ // Lichtschein und Dampf
    float g=uHat==1?b.a:pow(max(0.,1.-length(vT*2.-1.)),2.2); vec3 c=pow(vC,vec3(1./2.2))*uTon.rgb; float a=g*uTon.a;
    o=vec4(c*a,uLicht>.5?0.:a); return;
  }
  vec3 n=normalize(vN),v=normalize(uEye-vW); if(dot(n,v)<0.)n=-n;
  vec3 c=vC*uTon.rgb; float a=uTon.a, leucht=vS.z+vG;
  if((k&1)!=0&&(k&32)==0){vec3 t=pow(b.rgb,vec3(2.2)); if((k&2)!=0){a*=b.a;c*=t/max(b.a,.001);}else c=mix(c,c*0.+t*uTon.rgb,b.a);}
  if((k&32)!=0){ // Relief: Höhe aus dem Bild, Normale aus der Steigung
    float h=b.r; vec3 px=dFdx(vW),py=dFdy(vW); float hx=dFdx(h),hy=dFdy(h); vec3 r1=cross(py,n),r2=cross(n,px); float de=dot(px,r1);
    n=normalize(abs(de)*n-sign(de)*(hx*r1+hy*r2)*.075); c*=mix(.55,1.12,h)*mix(vec3(1.),vec3(1.16,.96,.7),1.-b.g)*mix(vec3(.2,.085,.04),vec3(1.),b.b);
  }
  if(a<.02)discard;
  if((k&28)!=0){vec3 q=(k&4)!=0?vec3(.5,15.,15.):(k&8)!=0?vec3(15.,.5,15.):vec3(15.,15.,.5); vec3 u=vO*q+(ns(vO*1.4+c*9.)-.5)*3.; float m=fb(u*.9),f=ns(u*3.1); c*=mix(.7,1.22,m)*mix(.86,1.06,f);}
  else if((k&64)==0)c*=mix(.86,1.13,fb(vO*3.1+c*5.));
  float rau=vS.x,met=vS.y,sch=schatten(n),d=dot(n,uSonne);
  float li=smoothstep(-.12,.95,d)*mix(sch,1.,.0);
  vec3 um=mix(uBoden,uHimmel,n.y*.5+.5);
  vec3 L=um+uSonneF*li;
  vec3 e1=uLP1-vW; float q1=dot(e1,e1); e1/=sqrt(q1); L+=uLF1*max(0.,dot(n,e1)*.8+.2)/(q1+.15);
  vec3 e2=uLP2-vW; float q2=dot(e2,e2); e2/=sqrt(q2); L+=uLF2*max(0.,dot(n,e2)*.8+.2)/(q2+.15);
  float gl=mix(140.,6.,rau); vec3 h1=normalize(uSonne+v),h2=normalize(e1+v);
  float sp=pow(max(dot(n,h1),0.),gl)*sch*(1.-rau)*1.6, sq=pow(max(dot(n,h2),0.),gl)*(1.-rau)*1.2/(q1+.4);
  vec3 r=reflect(-v,n); float fr=pow(1.-max(dot(n,v),0.),4.);
  vec3 spieg=mix(uBoden*.7,uHimmel*1.5,smoothstep(-.35,.6,r.y))+uSonneF*pow(max(dot(r,uSonne),0.),mix(40.,5.,rau))*1.5*sch+uLF1*pow(max(dot(r,e1),0.),mix(30.,5.,rau))*.6/(q1+.3);
  vec3 col=c*L*(1.-met*.75);
  col+=mix(vec3(1.),c*1.4,met)*(uSonneF*sp+uLF1*sq)*mix(.55,1.6,met);
  col+=spieg*mix(vec3(.035+.3*fr*(1.-rau)),c*1.7,met);
  col+=c*leucht+c*uLicht;
  if(uNass>0.)a*=vW.y<0.?uNass*exp(vW.y*1.25)*(.75+.5*ns(vec3(vW.x*3.,vW.y*9.,1.))):0.;
  o=vec4(film(col),1.)*a;
}`

  // Für die Schattenkarte zählt nur, wo die Ecken liegen. Mit dem großen Programm von oben wäre sie auf langsamen Geräten teurer als das ganze Bild.
  const VS_SCHATTEN = `#version 300 es
layout(location=0) in vec3 aP; layout(location=5) in vec4 aI; uniform mat4 uVP,uM;
void main(){gl_Position=uVP*(uM*vec4(aP*aI.w+aI.xyz,1.));}`
  const FS_SCHATTEN = `#version 300 es
precision mediump float; void main(){}`

  function programm(gl, vs, fs) {
    const p = gl.createProgram()
    for (const [art, q] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s) || 'Shader')
      gl.attachShader(p, s); gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'Programm')
    const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(p, i); U[name] = gl.getUniformLocation(p, name) }
    return { p, U }
  }

  // ---------- Eine Requisite mit all ihren Teilen ----------
  function szene(gl, U, def) {
    const teile = [], bilder = [], puffer = [], vaos = [], schriften = new Map()
    const k = {
      T, S, RX, RY, RZ, X, I, auf, klemm, sanft, teil, misch, wippe, fall, norm, rundeck, TAU, PI, sin, cos, abs, min, max, floor,
      geo: () => new Geo(),
      // Leinwand als Bild auf einer Fläche
      bild(w, h, male, o = {}) {
        const c = document.createElement('canvas'); c.width = w; c.height = h
        const x = c.getContext('2d'), t = gl.createTexture(); bilder.push(t)
        const b = { t, w, h, male(f) {
          x.save(); x.clearRect(0, 0, w, h); f(x, w, h); x.restore()
          gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
          for (const a of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, a, o.kachel ? gl.REPEAT : gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D)
          if (szene.scharf) gl.texParameterf(gl.TEXTURE_2D, szene.scharf, 8)
          return b
        } }
        return male ? b.male(male) : b
      },
      // Beschriftung: wird einmal gemalt und dann wiederverwendet
      schrift(text, o = {}) {
        const key = text + JSON.stringify(o); if (schriften.has(key)) return schriften.get(key)
        const h = o.h || 128, w = o.w || h * 2, b = k.bild(w, h, (x) => {
          if (o.grund) { x.fillStyle = o.grund; x.fillRect(0, 0, w, h) }
          if (o.vorher) o.vorher(x, w, h)
          let g = o.gr || h * .8; const f = () => { x.font = `${o.dick || 800} ${g}px ${o.font || AK.SCHRIFT}` }; f()
          while (x.measureText(text).width > w * (o.breit || .9) && g > 8) { g *= .96; f() }
          x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = o.farbe || '#15161c'
          const m = x.measureText('0'), hh = m.actualBoundingBoxAscent
          x.fillText(text, w / 2 + (o.dx || 0), h / 2 + hh / 2 + (o.dy || 0))
          if (o.nachher) o.nachher(x, w, h)
        })
        schriften.set(key, b); return b
      },
      // Ein Teil: Geometrie einmal hochladen, danach nur Matrix und Zustand ändern
      teil3(g, o = {}) {
        const vao = gl.createVertexArray(), b = gl.createBuffer(); puffer.push(b); vaos.push(vao)
        gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW)
        let off = 0;[3, 3, 3, 2, 4].forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 60, off); off += s * 4 })
        const t = Object.assign({ vao, n: g.v.length / 15, m: I(), an: true, ton: [1, 1, 1, 1], licht: 0, uv: [0, 0, 1, 1], bild: null, art: 0, schatten: true, viele: 0, tiefe: true }, o)
        if (o.viele) { // viele gleiche Teile in einem Rutsch: je [x, y, z, Größe, r, g, b, Leuchten]
          t.werte = new Float32Array(o.viele * 8); t.ib = gl.createBuffer(); puffer.push(t.ib); gl.bindBuffer(gl.ARRAY_BUFFER, t.ib); gl.bufferData(gl.ARRAY_BUFFER, t.werte.byteLength, gl.DYNAMIC_DRAW)
          for (const i of [5, 6]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, (i - 5) * 16); gl.vertexAttribDivisor(i, 1) }
          t.neu = true
        }
        gl.bindVertexArray(null); teile.push(t); return t
      },
      // Teil wieder wegnehmen (für Gleise, die zum Code passen müssen)
      entferne(t) { const i = teile.indexOf(t); if (i >= 0) { teile.splice(i, 1); gl.deleteVertexArray(t.vao) } },
      // Lichtfleck, der immer zur Kamera schaut (art 3); additiv = leuchtet, sonst Dampf
      schein(o = {}) { return k.teil3(new Geo().flaeche(1, 1, { f: o.f || '#ffd28a', glatt: true }), Object.assign({ art: 3, licht: o.dampf ? 0 : 1, schatten: false }, o)) },
      hin(x, y, z, s, dreh = 0, sy = s) { return X(T(x, y, z), RZ(dreh), S(s, sy, 1)) }
    }
    const modell = def.bauen(k)
    return { def, modell, teile, k, weg() { vaos.forEach(v => gl.deleteVertexArray(v)); puffer.forEach(b => gl.deleteBuffer(b)); bilder.forEach(t => gl.deleteTexture(t)) } }
  }

  // ---------- Bühne: eine Leinwand, fünf Requisiten ----------
  AK.SCHRIFT = '"Barlow Condensed", Impact, sans-serif'
  AK.modelle = AK.modelle || {}
  AK.modell = (id, def) => { AK.modelle[id] = def }

  AK.buehne = canvas => {
    let gl = null
    try { gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }) } catch (e) { gl = null }
    if (!gl) return null
    const N = 1024
    let pr, ps, sz = null, id = null, lauf = null, schatten = null, boden = null, tot = false
    function start() {
      const ext = gl.getExtension('EXT_texture_filter_anisotropic'); szene.scharf = ext ? ext.TEXTURE_MAX_ANISOTROPY_EXT : 0
      pr = programm(gl, VS, FS); ps = programm(gl, VS_SCHATTEN, FS_SCHATTEN)
      const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, N, N, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
      for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, a, v)
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      schatten = { t, f }; boden = null; sz = null; id = null
    }
    try { start() } catch (e) { console.error(e); return null }
    const u3 = (n, v) => gl.uniform3f(pr.U[n], v[0], v[1], v[2])
    const licht = (h, s = 1) => lin(h).map(v => v * s)

    // Ein Teil bereitlegen. Zurück kommt seine Lage in der Welt.
    function bereite(t, welt) {
      gl.bindVertexArray(t.vao)
      if (!t.viele) { gl.vertexAttrib4f(5, 0, 0, 0, 1); gl.vertexAttrib4f(6, 1, 1, 1, 0) }
      else if (t.neu) { gl.bindBuffer(gl.ARRAY_BUFFER, t.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, t.werte); t.neu = false }
      return welt ? mal(welt, t.m) : t.m
    }
    const los = t => t.viele ? gl.drawArraysInstanced(gl.TRIANGLES, 0, t.n, t.zahl === undefined ? t.viele : t.zahl) : gl.drawArrays(gl.TRIANGLES, 0, t.n)
    function zeichne(t, welt) {
      const { U } = pr, m = bereite(t, welt)
      gl.uniformMatrix4fv(U.uM, false, m); gl.uniformMatrix3fv(U.uNM, false, nmat(m)); gl.uniform4fv(U.uUV, t.uv); gl.uniform4fv(U.uTon, t.ton); gl.uniform1f(U.uLicht, t.licht)
      gl.uniform1i(U.uHat, t.bild ? 1 : 0); if (t.bild) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.bild.t) }
      los(t)
    }

    const B = {
      gl, k: null,
      // Requisite und Band wechseln
      lade(neu, l) {
        if (tot) return
        if (id !== neu) { if (sz) sz.weg(); sz = AK.modelle[neu] ? szene(gl, pr.U, AK.modelle[neu]) : null; id = neu; B.k = sz && sz.k }
        lauf = l; if (sz) sz.modell.lade(l)
      },
      // Ein Bild malen: Stelle x auf dem Band, Uhr für ruhige Bewegung, neugier 0..1 beim Darüberfahren
      mal(x, uhr, neugier = 0) {
        if (tot || !sz) return
        const d = sz.def, b = d.buehne, l = d.licht, w = canvas.width, h = canvas.height, { U } = pr
        if (!w || !h) return
        sz.modell.bild(x, uhr, neugier)
        const welt = sz.modell.welt || null
        // Kamera wie in Blender: verschobener Bildausschnitt statt geschwenkter Kamera
        const H = b.t - b.b, L = b.cx - 1.2 * H, R = b.cx + 1.2 * H, br = min(R - L, H * w / h), li = L + (R - L - br) * (b.rand === undefined ? 1 : b.rand), re = li + br, n = .1, f = 80
        const P = [2 / (re - li), 0, 0, 0, 0, 2 / H, 0, 0, (re + li) / (re - li), (b.t + b.b) / H, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]
        const VP = mal(P, T(-b.eye[0], -b.eye[1], -b.eye[2]))
        const s = norm(l.richtung), c = l.mitte || [0, 1, 0], q = l.radius || 2.4
        const LP = mal([1 / q, 0, 0, 0, 0, 1 / q, 0, 0, 0, 0, -1 / (q * 2), 0, 0, 0, -1, 1], blick([c[0] + s[0] * q * 2, c[1] + s[1] * q * 2, c[2] + s[2] * q * 2], c))
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE)
        // 1. Schattenkarte aus Sicht der Lampe
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null)
        gl.bindFramebuffer(gl.FRAMEBUFFER, schatten.f); gl.viewport(0, 0, N, N); gl.clear(gl.DEPTH_BUFFER_BIT)
        gl.useProgram(ps.p); gl.uniformMatrix4fv(ps.U.uVP, false, LP); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2)
        for (const t of sz.teile) if (t.an && t.schatten && !t.art) { gl.uniformMatrix4fv(ps.U.uM, false, bereite(t, welt)); los(t) }
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
        // 2. Bild
        gl.useProgram(pr.p); gl.uniform1i(U.uBild, 0); gl.uniform1i(U.uSch, 1); gl.uniformMatrix4fv(U.uLP, false, LP)
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, schatten.t); gl.activeTexture(gl.TEXTURE0)
        gl.uniformMatrix4fv(U.uVP, false, VP); gl.uniform3fv(U.uEye, b.eye); gl.uniform3fv(U.uSonne, s); u3('uSonneF', licht(l.sonne, l.kraft)); u3('uHimmel', licht(l.himmel, l.hell || 1)); u3('uBoden', licht(l.boden, l.hell || 1)); u3('uSchimmer', l.schimmer || [0, 0, 0])
        const p1 = l.lampe1 || [0, 9, 0, '#000000', 0], p2 = l.lampe2 || [0, 9, 0, '#000000', 0], e1 = sz.modell.lampe1 || 1, e2 = sz.modell.lampe2 === undefined ? 1 : sz.modell.lampe2
        gl.uniform3f(U.uLP1, p1[0], p1[1], p1[2]); u3('uLF1', licht(p1[3], p1[4] * e1)); gl.uniform3f(U.uLP2, p2[0], p2[1], p2[2]); u3('uLF2', licht(p2[3], p2[4] * e2))
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        // 2a. Schatten auf dem gemalten Boden
        if (d.fuss) {
          if (!boden) boden = B.k.teil3(new Geo().viereck([-6, 0, 6], [6, 0, 6], [6, 0, -6], [-6, 0, -6], { glatt: true }), { an: false })
          const g = d.fuss; gl.uniform1i(U.uArt, 2); gl.uniform4f(U.uFuss, g.x || 0, g.z || 0, g.w, g.d); gl.uniform4f(U.uFuss2, g.dreh || 0, g.rund ? 1 : 0, g.weich || 6, g.tief === undefined ? .6 : g.tief); gl.uniform3f(U.uCatch, g.reich || 4, g.schatten === undefined ? .55 : g.schatten, 1)
          gl.depthMask(false); boden.m = T(0, g.y || 0, 0); zeichne(boden); gl.depthMask(true)
        }
        // 2b. nasses Pflaster: dieselbe Requisite noch einmal auf dem Kopf, blass
        gl.uniform1i(U.uArt, 0)
        if (d.nass) {
          const um = welt ? mal(S(1, -1, 1), welt) : S(1, -1, 1); gl.uniform1f(U.uNass, d.nass)
          for (const farbe of [false, true]) { gl.colorMask(farbe, farbe, farbe, farbe); gl.depthFunc(farbe ? gl.EQUAL : gl.LEQUAL); for (const t of sz.teile) if (t.an && !t.art && !t.misch) zeichne(t, um) }
          gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniform1f(U.uNass, 0)
        }
        // 2c. feste Teile, 2d. Durchsichtiges und Leuchtendes
        for (const t of sz.teile) if (t.an && !t.art && !t.misch) zeichne(t, welt)
        for (const t of sz.teile) if (t.an && !t.art && t.misch) { gl.depthMask(false); zeichne(t, welt); gl.depthMask(true) }
        gl.uniform1i(U.uArt, 3); gl.depthMask(false)
        for (const t of sz.teile) if (t.an && t.art === 3) { if (!t.tiefe) gl.disable(gl.DEPTH_TEST); zeichne(t, welt); gl.enable(gl.DEPTH_TEST) }
        gl.depthMask(true); gl.bindVertexArray(null)
      },
      groesse(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h } },
      get modell() { return sz && sz.modell },
      onzurueck: null
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); tot = true })
    canvas.addEventListener('webglcontextrestored', () => { try { const a = id, l = lauf; start(); tot = false; if (a) B.lade(a, l); if (B.onzurueck) B.onzurueck() } catch (e) { console.error(e) } })
    return B
  }
  AK.mathe = { klemm, sanft, teil, misch, wippe, fall, lin }
})()
