// WatchGoat · gemeinsame WebGL2-Werkstatt für alle zehn Requisiten.
// Geometrie (Kasten, Drehkörper, Ring, Röhre, Umriss-Körper, Fläche), Cel-Licht in zwei harten Stufen,
// Tusche-Kontur über eine nach außen geschobene Hülle, Seiten- und Stoffbiegung im Vertex-Shader
// und die Steuerung (Öffnen/Schließen, Ruhe, Sichtbarkeit, Kontextverlust) mit dem Vertrag der Seite:
// AL.mount(canvas, modell) → { setOpen(flag, instant), setEpisode(n, info), destroy() } oder null ohne WebGL2.
;(() => {
  'use strict'
  const { sin, cos, sqrt, PI, min, max, abs, tan } = Math
  const TAU = PI * 2

  // ---------- 4×4-Matrizen, Spaltenreihenfolge ----------
  const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
  function mul(a, b) {
    const o = new Array(16)
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
    }
    return o
  }
  const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]
  const S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]
  const RX = a => { const c = cos(a), s = sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1] }
  const RY = a => { const c = cos(a), s = sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1] }
  const RZ = a => { const c = cos(a), s = sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }
  const X = (...m) => m.reduce((a, b) => mul(a, b), I())
  const apply = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]
  // Normalenmatrix (invers-transponiert, 3×3) auch für ungleich skalierte Teile
  function nmat(m) {
    const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10]
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g
    const det = a * A + b * B + c * C || 1e-9
    return [A / det, B / det, C / det,
      -(b * i - c * h) / det, (a * i - c * g) / det, -(a * h - b * g) / det,
      (b * f - c * e) / det, -(a * f - c * d) / det, (a * e - b * d) / det]
  }
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l] }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  function persp(fov, asp, n, f) {
    const t = 1 / tan(fov / 2)
    return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]
  }
  function look(eye, at, up = [0, 1, 0]) {
    const z = norm(sub(eye, at)), x = norm(cross(up, z)), y = cross(z, x)
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]
  }
  // Quaternionen für Würfel & Co.
  const qAxis = (ax, a) => { const s = sin(a / 2), n = norm(ax); return [n[0] * s, n[1] * s, n[2] * s, cos(a / 2)] }
  const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]
  function qSlerp(a, b, t) {
    let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
    if (d < 0) { b = b.map(v => -v); d = -d }
    if (d > .9995) { const r = a.map((v, i) => v + (b[i] - v) * t); const l = Math.hypot(...r); return r.map(v => v / l) }
    const th = Math.acos(d), s = sin(th)
    return a.map((v, i) => (v * sin((1 - t) * th) + b[i] * sin(t * th)) / s)
  }
  function qMat(q) {
    const [x, y, z, w] = q
    return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
      2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, 0, 0, 0, 1]
  }
  // Drehung, die Vektor a auf Vektor b bringt
  function qFromTo(a, b) {
    a = norm(a); b = norm(b)
    const d = dot(a, b)
    if (d < -.9999) { const ax = abs(a[0]) < .9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0]); return qAxis(ax, PI) }
    const c = cross(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q)
    return q.map(v => v / l)
  }

  const col = h => typeof h === 'string' ? [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255] : h
  const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x) }
  const seg = (p, a, b) => ease((p - a) / (b - a))
  const lerp = (a, b, t) => a + (b - a) * t
  // Gedämpfte Feder für das „Setzen“ am Ende einer Bewegung (0 → 1 mit kleinem Überschwingen)
  const settle = (x, k = 1) => { x = clamp(x); return 1 - (1 - x) * (1 - x) * (1 - x) * cos(x * PI * 1.5 * k) }

  // ---------- Geometrie-Baukasten ----------
  // Ein Punkt: Position, Normale, Farbe, Texturkoordinate, Merkmal (1 Textur, 2 leuchtend, 4 Metall, 8 Textur-Alpha)
  class Geo {
    constructor() { this.v = []; this.m = I(); this.n = nmat(this.m) }
    at(m) { this.m = m || I(); this.n = nmat(this.m); return this }
    vert(p, n, c, uv, f) {
      const P = apply(this.m, p), N = this.n
      const q = norm([N[0] * n[0] + N[3] * n[1] + N[6] * n[2], N[1] * n[0] + N[4] * n[1] + N[7] * n[2], N[2] * n[0] + N[5] * n[1] + N[8] * n[2]])
      this.v.push(P[0], P[1], P[2], q[0], q[1], q[2], c[0], c[1], c[2], uv ? uv[0] : 0, uv ? uv[1] : 0, f || 0)
    }
    tri(a, b, c, color, f = 0, uv) {
      const n = norm(cross(sub(b, a), sub(c, a))), k = col(color)
      this.vert(a, n, k, uv && uv[0], f); this.vert(b, n, k, uv && uv[1], f); this.vert(c, n, k, uv && uv[2], f)
      return this
    }
    quad(a, b, c, d, color, f = 0, uv) {
      this.tri(a, b, c, color, f, uv && [uv[0], uv[1], uv[2]]); this.tri(a, c, d, color, f, uv && [uv[0], uv[2], uv[3]]); return this
    }
    // Kasten mit Außennormalen; o.cols pro Seite (px nx py ny pz nz), o.tex = Seite mit Textur (uv 0..1, oben links 0,0)
    box(w, h, d, color, o = {}) {
      const x = w / 2, y = h / 2, z = d / 2, C = o.cols || {}
      const F = {
        pz: [[-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]], nz: [[x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]],
        px: [[x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]], nx: [[-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]],
        py: [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]], ny: [[-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]]
      }
      for (const k in F) {
        const t = o.tex === k || (Array.isArray(o.tex) && o.tex.includes(k))
        this.quad(...F[k], C[k] || color, (o.f || 0) | (t ? 1 : 0) | (C[k] && o.glowSide === k ? 2 : 0), [[0, 1], [1, 1], [1, 0], [0, 0]])
      }
      return this
    }
    // Drehkörper um die Y-Achse aus Profil [[r, y], …]; Normale je Profilabschnitt (Facetten), rund ums Teil weich
    lathe(prof, seg, color, o = {}) {
      const a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, k = col(color), f = o.f || 0
      const P = (r, y, t) => [r * sin(t), y, r * cos(t)]
      // Profil-Normalen je Abschnitt; mit o.smooth an den Profilpunkten gemittelt (weiche Rundung statt Facetten)
      const sn = prof.map((_, i) => { if (!i) return null; const [r0, y0] = prof[i - 1], [r1, y1] = prof[i], nr = y1 - y0, ny = -(r1 - r0), l = Math.hypot(nr, ny) || 1; return [nr / l, ny / l] })
      const pn = prof.map((_, i) => { const a = sn[i] || sn[i + 1], b = sn[i + 1] || sn[i], x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l] })
      for (let i = 1; i < prof.length; i++) {
        const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]
        const A = o.smooth ? pn[i - 1] : sn[i], B = o.smooth ? pn[i] : sn[i]
        const kk = o.cols ? col(o.cols[i - 1] || color) : k
        for (let j = 0; j < seg; j++) {
          const t0 = a0 + (a1 - a0) * j / seg, t1 = a0 + (a1 - a0) * (j + 1) / seg
          const N = (n, t) => [n[0] * sin(t), n[1], n[0] * cos(t)]
          const u0 = j / seg, u1 = (j + 1) / seg, v0 = (i - 1) / (prof.length - 1), v1 = i / (prof.length - 1)
          const q = [[P(r0, y0, t0), N(A, t0), [u0, v0]], [P(r0, y0, t1), N(A, t1), [u1, v0]], [P(r1, y1, t1), N(B, t1), [u1, v1]], [P(r1, y1, t0), N(B, t0), [u0, v1]]]
          for (const idx of [0, 1, 2, 0, 2, 3]) this.vert(q[idx][0], q[idx][1], kk, q[idx][2], f)
        }
      }
      return this
    }
    cyl(r, h, seg, color, o = {}) {
      const r2 = o.r2 === undefined ? r : o.r2
      const p = o.open ? [[r, -h / 2], [r2, h / 2]] : [[0, -h / 2], [r, -h / 2], [r2, h / 2], [0, h / 2]]
      return this.lathe(p, seg, color, o)
    }
    sphere(r, seg, color, o = {}) {
      const p = []
      for (let i = 0; i <= seg; i++) { const a = -PI / 2 + PI * i / seg; p.push([r * cos(a), r * sin(a)]) }
      return this.lathe(p, seg * 2, color, o)
    }
    // Ring um die Y-Achse (liegt in der XZ-Ebene); o.flat → rechteckiger Querschnitt (w, h)
    torus(R, r, su, sv, color, o = {}) {
      const k = col(color), f = o.f || 0, sy = o.sy || 1
      for (let i = 0; i < su; i++) for (let j = 0; j < sv; j++) {
        const pts = []
        for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) {
          const t = TAU * a / su, p = TAU * b / sv
          const n = [cos(p) * sin(t), sin(p), cos(p) * cos(t)]
          pts.push([[(R + r * cos(p)) * sin(t), r * sin(p) * sy, (R + r * cos(p)) * cos(t)], norm([n[0], n[1] / sy, n[2]]), [a / su, b / sv]])
        }
        for (const idx of [0, 1, 2, 0, 2, 3]) this.vert(pts[idx][0], pts[idx][1], k, pts[idx][2], f)
      }
      return this
    }
    // Röhre entlang eines Pfads [[x,y,z],…]
    tube(path, r, sv, color, o = {}) {
      const k = col(color), f = o.f || 0, n = path.length, closed = !!o.closed
      const frames = path.map((p, i) => {
        const a = path[closed ? (i - 1 + n) % n : max(0, i - 1)], b = path[closed ? (i + 1) % n : min(n - 1, i + 1)]
        const t = norm(sub(b, a)), ref = abs(t[2]) > .95 ? [0, 1, 0] : [0, 0, 1]
        const u = norm(cross(t, ref)), w = cross(t, u)
        return [u, w]
      })
      const ring = i => Array.from({ length: sv + 1 }, (_, j) => {
        const a = TAU * j / sv, [u, w] = frames[i], d = [u[0] * cos(a) + w[0] * sin(a), u[1] * cos(a) + w[1] * sin(a), u[2] * cos(a) + w[2] * sin(a)]
        const rr = typeof r === 'function' ? r(i / (n - 1)) : r
        return [[path[i][0] + d[0] * rr, path[i][1] + d[1] * rr, path[i][2] + d[2] * rr], d, [i / (n - 1), j / sv]]
      })
      const last = closed ? n : n - 1
      for (let i = 0; i < last; i++) {
        const A = ring(i), B = ring((i + 1) % n)
        for (let j = 0; j < sv; j++) {
          const q = [A[j], A[j + 1], B[j + 1], B[j]]
          for (const idx of [0, 1, 2, 0, 2, 3]) this.vert(q[idx][0], q[idx][1], k, q[idx][2], f)
        }
      }
      return this
    }
    // Umriss [[x,y],…] (gegen den Uhrzeigersinn) in der XY-Ebene, um depth in Z gezogen; o.tex → Vorderseite mit Textur
    extrude(poly, depth, color, o = {}) {
      const z = depth / 2, k = col(color), side = col(o.side || color), f = o.f || 0
      let area = 0
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1] }
      if (area < 0) poly = poly.slice().reverse()
      let xs = poly.map(p => p[0]), ys = poly.map(p => p[1])
      const x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys)
      const uv = p => [(p[0] - x0) / (x1 - x0), (y1 - p[1]) / (y1 - y0)]
      const tris = earcut(poly)
      for (const [a, b, c] of tris) {
        const A = poly[a], B = poly[b], C = poly[c]
        this.vert([A[0], A[1], z], [0, 0, 1], k, uv(A), f | (o.tex ? 1 : 0)); this.vert([B[0], B[1], z], [0, 0, 1], k, uv(B), f | (o.tex ? 1 : 0)); this.vert([C[0], C[1], z], [0, 0, 1], k, uv(C), f | (o.tex ? 1 : 0))
        const bk = o.back ? col(o.back) : k
        this.vert([A[0], A[1], -z], [0, 0, -1], bk, uv(A), f | (o.texBack ? 1 : 0)); this.vert([C[0], C[1], -z], [0, 0, -1], bk, uv(C), f | (o.texBack ? 1 : 0)); this.vert([B[0], B[1], -z], [0, 0, -1], bk, uv(B), f | (o.texBack ? 1 : 0))
      }
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length]
        const n = norm([b[1] - a[1], -(b[0] - a[0]), 0])
        const q = [[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], -z], [a[0], a[1], -z]]
        for (const idx of [0, 1, 2, 0, 2, 3]) this.vert(q[idx], n, side, [0, 0], o.sideF === undefined ? f : o.sideF)
      }
      return this
    }
    // Fläche in der XY-Ebene, Normale +Z, unterteilt (für Stoff und Seiten); uv 0,0 oben links
    plane(w, h, nx, ny, color, o = {}) {
      const k = col(color), f = o.f || 0, x0 = o.x0 === undefined ? -w / 2 : o.x0, y0 = o.y0 === undefined ? -h / 2 : o.y0
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [[x0 + w * a / nx, y0 + h * b / ny, 0], [a / nx, 1 - b / ny]])
        for (const idx of [0, 1, 2, 0, 2, 3]) this.vert(q[idx][0], [0, 0, 1], k, q[idx][1], f)
      }
      return this
    }
    // Scheibe in der XY-Ebene (Zifferblatt, Plakette), uv aus Position
    disc(r, seg, color, o = {}) {
      const k = col(color), f = o.f || 0
      for (let i = 0; i < seg; i++) {
        const a = TAU * i / seg, b = TAU * (i + 1) / seg
        const P = t => [r * cos(t), r * sin(t), 0], U = t => [.5 + .5 * cos(t), .5 - .5 * sin(t)]
        this.vert([0, 0, 0], [0, 0, 1], k, [.5, .5], f); this.vert(P(a), [0, 0, 1], k, U(a), f); this.vert(P(b), [0, 0, 1], k, U(b), f)
      }
      return this
    }
  }
  // Ohrenschneiden für einfache Polygone (gegen den Uhrzeigersinn)
  function earcut(poly) {
    const idx = poly.map((_, i) => i), out = []
    let area = 0
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; area += a[0] * b[1] - b[0] * a[1] }
    if (area < 0) idx.reverse()
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    const inside = (p, a, b, c) => cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0
    let guard = 0
    while (idx.length > 3 && guard++ < 5000) {
      let cut = false
      for (let i = 0; i < idx.length; i++) {
        const ia = idx[(i - 1 + idx.length) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length]
        const a = poly[ia], b = poly[ib], c = poly[ic]
        if (cr(a, b, c) <= 1e-12) continue
        if (idx.some(j => j !== ia && j !== ib && j !== ic && inside(poly[j], a, b, c))) continue
        out.push([ia, ib, ic]); idx.splice(i, 1); cut = true; break
      }
      if (!cut) break
    }
    if (idx.length === 3) out.push(idx.slice())
    return out
  }

  // ---------- Shader ----------
  const VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec2 aT; layout(location=4) in float aF;
  uniform mat4 uVP,uM; uniform mat3 uNM; uniform vec3 uEye; uniform float uOut;
  uniform vec4 uWave,uWaveB,uBend,uUV;
  out vec3 vW,vN,vC; out vec2 vT; flat out int vF; out float vFace;
  void main(){
    vec3 p=aP,n=aN;
    if(uBend.z>.5){
      // Seite um den Rücken (x=0, entlang y) drehen und dabei biegen
      float x=max(p.x,0.),c=uBend.y,a=uBend.x+c*x;
      vec2 q=abs(c)<1e-4?vec2(cos(uBend.x),sin(uBend.x))*x:vec2(sin(a)-sin(uBend.x),cos(uBend.x)-cos(a))/c;
      vec3 nn=vec3(-sin(a),0.,cos(a));
      p=vec3(q.x,p.y,q.y)+nn*p.z;
      n=normalize(nn*n.z+vec3(cos(a),0.,sin(a))*n.x+vec3(0.,n.y,0.));
    }
    if(uWave.x>0.){
      // Stoff im Wind: uWaveB.x 0 = Fahne am Mast (Gewicht wächst mit x), 1 = hängendes Banner (wächst nach unten)
      float w=clamp((uWaveB.x<.5?p.x-uWave.w:uWave.w-p.y)/uWaveB.y,0.,1.);
      float ph=(uWaveB.x<.5?p.x:-p.y)*uWave.y-uWave.z+(uWaveB.x<.5?p.y*.8:p.x*1.1);
      p.z+=uWave.x*w*(sin(ph)+.35*sin(ph*1.9+1.3));
      float d=uWave.x*w*uWave.y*cos(ph);
      vec3 g=normalize(uWaveB.x<.5?vec3(-d,0.,1.):vec3(0.,d,1.));
      n=abs(n.z)>.5?g*sign(n.z):n;
    }
    vec4 w=uM*vec4(p,1.); vec3 wn=normalize(uNM*n);
    vFace=1.;
    if(uOut>0.){w.xyz+=wn*uOut;vFace=dot(wn,uEye-w.xyz);}
    vW=w.xyz;vN=wn;vC=aC;vT=uUV.xy+aT*uUV.zw;vF=int(aF+.5);
    gl_Position=uVP*w;
  }`
  const FS = `#version 300 es
  precision highp float;
  in vec3 vW,vN,vC; in vec2 vT; flat in int vF; in float vFace;
  uniform sampler2D uTex; uniform int uHasTex,uPass;
  uniform vec3 uEye,uKey,uShade,uRim,uInk,uSky; uniform vec4 uTint; uniform float uGlow;
  out vec4 o;
  void main(){
    if(uPass==1){if(vFace>0.)discard;o=vec4(uInk,1.);return;}
    vec3 n=normalize(vN),v=normalize(uEye-vW);
    if(dot(n,v)<0.)n=-n;
    vec3 c=vC;float a=1.;
    if((vF&1)!=0&&uHasTex==1){vec4 t=texture(uTex,vT);c=mix(c,t.rgb,t.a);if((vF&8)!=0)a=t.a;}
    c*=uTint.rgb;a*=uTint.a;
    if(a<.01)discard;
    if((vF&2)!=0){o=vec4(c*(1.+uGlow),a);return;}
    float d=dot(n,uKey);
    float lit=smoothstep(.0,.08,d),hi=smoothstep(.6,.68,d);
    vec3 col=mix(c*uShade,c,lit)+c*hi*.12;
    float fr=1.-max(dot(n,v),0.);
    col+=uRim*smoothstep(.6,.68,fr)*(.3+.7*lit)*.5;
    vec3 h=normalize(uKey+v);float sp=pow(max(dot(n,h),0.),48.);
    if((vF&4)!=0){
      vec3 r=reflect(-v,n);float band=.5+.5*sin(r.y*5.5+r.x*2.3+r.z*1.1);
      col=mix(c*uShade*.85,c*1.12,clamp(smoothstep(.4,.48,band)*.75+lit*.35,0.,1.))+uSky*smoothstep(.82,.9,band)*.35;
      col+=vec3(1.)*smoothstep(.3,.4,sp)*.85;
    }else col+=vec3(1.)*smoothstep(.55,.65,sp)*.18;
    col+=c*uGlow;
    o=vec4(col,a);
  }`

  function program(gl) {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s); gl.deleteShader(s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const U = {}
    for (const n of ['uVP', 'uM', 'uNM', 'uEye', 'uOut', 'uWave', 'uWaveB', 'uBend', 'uUV', 'uTex', 'uHasTex', 'uPass', 'uKey', 'uShade', 'uRim', 'uInk', 'uSky', 'uTint', 'uGlow'])
      U[n] = gl.getUniformLocation(p, n)
    return { p, U }
  }

  // ---------- Szene eines Modells ----------
  function scene(gl, def) {
    const { p, U } = program(gl)
    const parts = [], textures = [], buffers = []
    const L = def.light || {}
    const kit = {
      gl, X, T, S, RX, RY, RZ, I, apply, mul, seg, ease, lerp, clamp, settle, col, TAU, PI,
      qAxis, qMul, qSlerp, qMat, qFromTo, norm, cross, dot, sub,
      geo: () => new Geo(),
      // Leinwand-Textur für Zahlen, Gravuren und Druck
      tex(w, h, draw, opt = {}) {
        const c = document.createElement('canvas'); c.width = w; c.height = h
        const ctx = c.getContext('2d'), t = gl.createTexture()
        textures.push(t)
        const o = {
          t, c, ctx, w, h,
          up() {
            gl.bindTexture(gl.TEXTURE_2D, t)
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
            const wrap = opt.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
            gl.generateMipmap(gl.TEXTURE_2D)
          },
          paint(fn) { ctx.save(); ctx.clearRect(0, 0, w, h); fn(ctx, w, h); ctx.restore(); o.up(); return o }
        }
        if (draw) o.paint(draw)
        return o
      },
      // Ein Teil: Geometrie einmal hochladen, pro Bild nur Matrix und Zustand setzen
      part(g, o = {}) {
        const vao = gl.createVertexArray(), buf = gl.createBuffer()
        gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.v), gl.STATIC_DRAW)
        const sizes = [3, 3, 3, 2, 1]
        let off = 0
        sizes.forEach((s, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, 48, off); off += s * 4 })
        gl.bindVertexArray(null)
        buffers.push(buf)
        const pt = Object.assign({ vao, n: g.v.length / 12, m: I(), on: true, glow: 0, tint: [1, 1, 1, 1], uv: [0, 0, 1, 1], outline: 0, tex: null, blend: 0, wave: null, waveB: [0, 1, 0, 0], bend: null, inst: null, vaoRef: vao }, o)
        parts.push(pt)
        return pt
      },
      // Billboard-Matrix (Partikel schauen zur Kamera)
      bill(x, y, z, s, rot = 0) {
        const v = view
        return X(T(x, y, z), [v[0], v[4], v[8], 0, v[1], v[5], v[9], 0, v[2], v[6], v[10], 0, 0, 0, 0, 1], RZ(rot), S(s))
      }
    }
    let view = I(), proj = I(), eye = def.cam.eye
    function camera(e, at) { eye = e; view = look(e, at || def.cam.at || [0, 0, 0]) }
    kit.camera = camera
    camera(def.cam.eye, def.cam.at)
    const model = def.build(kit)
    const key = norm(L.key || [-.55, .75, .6])
    function drawPart(pt, pass) {
      const list = pt.inst || [pt]
      gl.bindVertexArray(pt.vao)
      gl.uniform1f(U.uGlow, pt.glow)
      gl.uniform4fv(U.uWave, pt.wave || [0, 0, 0, 0]); gl.uniform4fv(U.uWaveB, pt.waveB)
      gl.uniform4fv(U.uBend, pt.bend ? [pt.bend[0], pt.bend[1], 1, 0] : [0, 0, 0, 0])
      gl.uniform1i(U.uHasTex, pt.tex ? 1 : 0)
      if (pt.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pt.tex.t) }
      for (const it of list) {
        if (it.on === false) continue
        const m = it.m || pt.m
        gl.uniformMatrix4fv(U.uM, false, m)
        gl.uniformMatrix3fv(U.uNM, false, nmat(m))
        gl.uniform4fv(U.uTint, it.tint || pt.tint)
        gl.uniform4fv(U.uUV, it.uv || pt.uv)
        if (it.glow !== undefined) gl.uniform1f(U.uGlow, it.glow)
        if (it.bend) gl.uniform4fv(U.uBend, [it.bend[0], it.bend[1], 1, 0])
        gl.uniform1f(U.uOut, pass === 1 ? pt.outline : 0)
        gl.drawArrays(gl.TRIANGLES, 0, pt.n)
      }
    }
    return {
      model,
      render(t, pr, dt, clock) {
        model.frame(t, pr, dt, clock)
        const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight
        gl.viewport(0, 0, w, h)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        gl.useProgram(p)
        proj = persp((def.cam.fov || 30) * PI / 180, w / h || 1, .1, 60)
        gl.uniformMatrix4fv(U.uVP, false, mul(proj, view))
        gl.uniform3fv(U.uEye, eye)
        gl.uniform3fv(U.uKey, key)
        gl.uniform3fv(U.uShade, col(L.shade || '#5a5f8c'))
        gl.uniform3fv(U.uRim, col(L.rim || '#ffffff'))
        gl.uniform3fv(U.uInk, col(L.ink || '#0b0a14'))
        gl.uniform3fv(U.uSky, col(L.sky || '#ffffff'))
        gl.uniform1i(U.uTex, 0)
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE)
        gl.disable(gl.BLEND); gl.depthMask(true)
        gl.uniform1i(U.uPass, 0)
        for (const pt of parts) if (pt.on && !pt.blend) drawPart(pt, 0)
        gl.uniform1i(U.uPass, 1)
        for (const pt of parts) if (pt.on && !pt.blend && pt.outline) drawPart(pt, 1)
        gl.uniform1i(U.uPass, 0)
        gl.enable(gl.BLEND); gl.depthMask(false)
        for (const pt of parts) if (pt.on && pt.blend) {
          if (pt.blend === 2) gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE)
          else gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
          drawPart(pt, 0)
        }
        gl.depthMask(true); gl.disable(gl.BLEND)
        gl.bindVertexArray(null)
      },
      destroy() {
        for (const pt of parts) gl.deleteVertexArray(pt.vao)
        for (const b of buffers) gl.deleteBuffer(b)
        for (const t of textures) gl.deleteTexture(t)
        gl.deleteProgram(p)
      }
    }
  }

  // ---------- Steuerung: Ruhe, Öffnen, Sichtbarkeit ----------
  function mount(canvas, def) {
    let gl = null
    try { gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }) } catch (e) { gl = null }
    if (!gl) return null
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let episode = 1, info = {}, idle = 0, clock = 0, p = 0, open = false, active = true, raf = 0, prior = 0
    let sc = null
    try { sc = scene(gl, def) } catch (e) { console.error(e); return null }
    const OPEN = def.open || .8, CLOSE = def.close || .55
    sc.model.number(episode, info)
    function draw(now) {
      raf = 0
      if (!active || document.hidden || !sc) return
      const dt = prior ? max(0, min(.1, (now - prior) / 1000)) : 0 // rAF-Zeitstempel kann älter sein als performance.now()
      prior = now
      if (reduced.matches) p = Number(open)
      else if (open) p = min(1, p + dt / OPEN)
      else p = max(0, p - dt / CLOSE)
      // Die Ruhebewegung bremst beim Öffnen ab und läuft beim Schließen von der gespeicherten Stelle wieder an.
      if (!reduced.matches) { const k = 1 - ease(p * 1.6); idle += dt * k; clock += dt }
      sc.render(idle, p, dt, clock)
      if (!reduced.matches && (!open || p < 1 || def.live)) raf = requestAnimationFrame(draw)
    }
    function refresh() { cancelAnimationFrame(raf); raf = 0; prior = 0; draw(performance.now()) }
    const resize = new ResizeObserver(() => {
      if (!canvas.clientWidth) return
      const size = min(1024, Math.round(canvas.clientWidth * min(2, devicePixelRatio || 1)))
      if (canvas.width !== size || canvas.height !== size) { canvas.width = canvas.height = size; refresh() }
    })
    const seen = new IntersectionObserver(([e]) => { active = e.isIntersecting; refresh() })
    function lost(e) { e.preventDefault(); sc = null; cancelAnimationFrame(raf) }
    function restored() { try { sc = scene(gl, def); sc.model.number(episode, info) } catch (e) { console.error(e) } refresh() }
    function fonts() { sc && sc.model.number(episode, info); refresh() }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    document.addEventListener('visibilitychange', refresh)
    reduced.addEventListener('change', refresh)
    document.fonts && document.fonts.ready.then(fonts)
    resize.observe(canvas); seen.observe(canvas)
    refresh()
    return {
      setOpen(v, instant = false) {
        if (!instant && open === !!v) return
        open = !!v
        if (instant) p = Number(open)
        refresh()
      },
      setEpisode(n, i = {}) {
        if (episode === n && JSON.stringify(info) === JSON.stringify(i)) return
        episode = n; info = i
        sc && sc.model.number(episode, info)
        refresh()
      },
      // Für Prüfungen: aktueller Öffnungsgrad
      get progress() { return p },
      destroy() {
        cancelAnimationFrame(raf)
        resize.disconnect(); seen.disconnect()
        canvas.removeEventListener('webglcontextlost', lost)
        canvas.removeEventListener('webglcontextrestored', restored)
        document.removeEventListener('visibilitychange', refresh)
        reduced.removeEventListener('change', refresh)
        sc && sc.destroy(); sc = null
        const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext()
      }
    }
  }

  // Gemeinsame Hilfen für Zahlen auf Texturen
  const FONT = '800 {s}px Barlow, "Barlow Condensed", Impact, sans-serif'
  function numFont(ctx, text, size, maxW) {
    let s = size
    ctx.font = FONT.replace('{s}', s)
    while (ctx.measureText(text).width > maxW && s > 10) { s -= 4; ctx.font = FONT.replace('{s}', s) }
    return s
  }

  window.AL = { mount, models: {}, model(id, def) { this.models[id] = def }, numFont, FONT }
})()
