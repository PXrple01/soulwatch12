from druck import *
d = Druck('karussell', '#1d082b', dict(himbeer=('#ff6d8a', '#e02f5e', '#8d1a50'), creme=('#fffaea', '#ffe9bd', '#dfa37f'), pflaume=('#7b3ba6', '#532379', '#301052'), gold=('#fff2a4', '#ffca38', '#c97a20'), birne=('#fff2a0', '#fff2a0', '#fff2a0', {'flach': 1}), aus=('#6d3a80', '#4b2560', '#2b1140'), petrol=('#5fd8cd', '#1b9f9a', '#0e5a66'), blau=('#7f9bff', '#3f5fd8', '#23338f'), kette=('#fff0c4', '#f0cf9a', '#a56a6a', {'ohne': 1}), trommel=('#3a1758', '#2a0f45', '#1d082b')))
N = 20; W = lambda i: TAU * i / N
def keil(r0, y0, r1, y1, ms, dreh=0):
    for i in range(N):
        a, b = W(i + dreh), W(i + 1 + dreh); v, f = [], []; k = 4
        for j in range(k + 1): t = a + (b - a) * j / k; v += [(r0 * math.sin(t), y0, r0 * math.cos(t)), (r1 * math.sin(t), y1, r1 * math.cos(t))]
        for j in range(k): f.append((2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1))
        netz(v, f, ms[i % len(ms)])
keil(.55, 2.12, 1.52, 2.12, (d.himbeer, d.creme)); keil(1.52, 2.12, 1.56, 2.34, (d.pflaume, d.himbeer)); keil(1.52, 2.34, .16, 3.2, (d.himbeer, d.creme)); keil(1.5, 2.13, 1.5, 2.33, (d.pflaume,))
for y in (2.12, 2.34): dreh(0, y, 0, [(1.55, -.022), (1.585, 0), (1.55, .022), (1.515, 0), (1.55, -.022)], d.gold, 60)
for i in range(N):
    t = W(i + .5); T = M(1.55 * math.sin(t), 2.12, 1.55 * math.cos(t), 0, math.degrees(t)); v = [(0, 0, 0)] + [(.235 * math.cos(-math.pi * j / 12), .19 * math.sin(-math.pi * j / 12), 0) for j in range(13)]
    o = netz(v, [(0, j, j + 1) for j in range(1, 13)], (d.creme, d.petrol)[i % 2]); o.matrix_world = T
for i in range(N * 2): t = W(i / 2 + .25); kugel(1.58 * math.sin(t), 2.23, 1.58 * math.cos(t), .036, d.birne, 12)
rund(0, 1.12, 0, .76, 1.0, d.trommel, seg=48); dreh(0, 1.08, 0, [(.0, 0), (.8, 0), (.83, .03), (.83, .08), (.77, .1)], d.gold, 48); dreh(0, 2.0, 0, [(.77, 0), (.83, .02), (.83, .08), (.7, .12)], d.gold, 48)
keil(.44, .2, .44, 1.0, (d.creme, d.petrol)); keil(.44, 1.0, .76, 1.09, (d.himbeer, d.creme))
rund(0, -.34, 0, 1.6, .16, d.pflaume, seg=60); keil(1.5, -.2, 1.5, .1, (d.himbeer, d.creme)); dreh(0, .1, 0, [(1.46, 0), (1.56, .0), (1.56, .05), (1.46, .06), (.3, .07)], d.gold, 60); rund(0, .16, 0, 1.4, .012, d.petrol, seg=60); [kugel(1.57 * math.sin(W(i / 1.5)), .125, 1.57 * math.cos(W(i / 1.5)), .035, d.birne, 12) for i in range(30)]; dreh(0, 3.2, 0, [(.18, 0), (.2, .05), (.1, .14), (.03, .2), (.02, .5), (0, .5)], d.gold, 24)
Z = {'3': '11111000100010000010000011000101110'}['3']; PH = -26
for r in range(7):
    for q in range(-9, 10):
        a = rad(PH) + q * .142; an = 0 <= q + 2 < 5 and Z[r * 5 + q + 2] == '1'; kugel(.775 * math.sin(a), 1.9 - r * .108, .775 * math.cos(a), .053 if an else .03, d.birne if an else d.aus, 14)
S_ = 11; phi = 1.0
for i in range(S_):
    t = TAU * (i + .84) / S_; T = M(0, 2.13, 0, 0, math.degrees(t)) @ M(0, 0, 1.3) @ M(rx=-math.degrees(phi)); m = (d.himbeer, d.petrol, d.gold, d.blau, d.creme)[i % 5]; L_ = 1.22
    for x in (-.15, .15):
        for z in (-.12, .1): o = rohr([(x, 0, 0), (x, -L_ + .22, 0), (x, -L_ + (.22 if z < 0 else .0), z)], .008, d.kette, 5); o.matrix_world = T
    kiste(0, -L_ - .05, .0, .36, .055, .3, m, fase=.02, eltern=T); kiste(0, -L_ - .02, -.14, .36, .34, .045, m, rx=-8, fase=.02, eltern=T)
    for x in (-.17, .17): kiste(x, -L_ + .1, 0, .03, .03, .28, d.gold, eltern=T)
    o = rohr([(-.17, -L_ + .12, .14), (.17, -L_ + .12, .14)], .016, d.gold, 6); o.matrix_world = T
# Luftballons vorn links
for i, (x, y, z, m) in enumerate(((-1.62, -.06, 1.5, d.himbeer), (-1.28, .16, 1.62, d.gold), (-1.72, .36, 1.42, d.petrol), (-1.36, .5, 1.36, d.creme), (-1.05, -.18, 1.72, d.blau), (-1.98, .12, 1.35, d.blau))):
    o = dreh(0, 0, 0, [(0, -.27), (.035, -.25), (.016, -.225), (.09, -.17), (.17, -.06), (.2, .04), (.18, .14), (.1, .21), (0, .235)], m, 28); o.matrix_world = M(x, y, z, 0, 0, (x + 1.45) * 30); rohr([(x - (x + 1.45) * .12, y - .26, z), (-1.42, -.9, 1.5), (-1.45, -1.9, 1.5)], .006, d.kette, 5)
d.kamera((-1.5, .12, 3.95), (-.12, 1.3, 0), -13, 50); d.sonne((-.5, .35, .9))
def hinten(xx, yy, s):
    b = np.broadcast_to(rgb('#4a1a6e'), (*xx.shape, 3)).copy(); b[strahlen(xx, yy, .52, .9, 22, .2)] = rgb('#6c2a8e'); P = s.punkte(12, 45); r = np.hypot(xx - .52, yy - .9); b[(.46 - r) / .3 > P] = rgb('#d04a80'); q = np.random.default_rng(2)
    for _ in range(26): x, y = q.random(), .1 + q.random() * 1.5; k = .004 + q.random() * .005; b[(np.abs(xx - x) ** .6 + np.abs(yy - y) ** .6) < k ** .6 * 1.3] = rgb('#ffe9a8')
    return b
def vorn(b, xx, yy, s): return streifen(titel(b, 'Das', 'Karussell', '#fffaea', '#e02f5e', '#1d082b', '#ffca38'), 2, 'for', 'Schleifen', '#1d082b', '#fffaea', ('#ffca38', '#e02f5e', '#1b9f9a'))
if __name__ == '__main__': d.drucken(hinten, vorn)
