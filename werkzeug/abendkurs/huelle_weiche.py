from druck import *
d = Druck('weiche', '#0a0e2b', dict(boden=('#3450bd', '#27409f', '#16276c'), kies=('#4f6bdc', '#3a56c2', '#1f3587'), holz=('#b0759c', '#84528a', '#4d3166'), schiene=('#ffffff', '#c9d3ff', '#6f86d8'), weg=('#fff6b8', '#ffd23c', '#d58a22'), rot=('#ff7458', '#e2382a', '#971c2e'), aus=('#7c2038', '#641830', '#40102a'), lampe=('#8dffb0', '#8dffb0', '#8dffb0', {'flach': 1}), mast=('#39427a', '#232a57', '#12163a'), weiss=('#fffdf3', '#f5edd6', '#aeb0d2'), gruen=('#4fd592', '#1f9f6a', '#0f5e4c'), tinte=('#0a0e2b', '#0a0e2b', '#0a0e2b', {'flach': 1, 'ohne': 1}), haus=('#1b2768', '#1b2768', '#1b2768', {'flach': 1, 'ohne': 1}), fenster=('#ffd86a', '#ffd86a', '#ffd86a', {'flach': 1, 'ohne': 1})))
kiste(0, -.1, -60, 260, .1, 140, d.boden)
def band(pts, off, b, y, h, m):
    v, f = [], []
    for i, p in enumerate(pts):
        a, c = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; tx, tz = c[0] - a[0], c[1] - a[1]; l = math.hypot(tx, tz); nx, nz = -tz / l, tx / l
        for q, yy in ((-b / 2, y), (-b / 2, y + h), (b / 2, y + h), (b / 2, y)): v.append((p[0] + nx * (off + q), yy, p[1] + nz * (off + q)))
    for i in range(len(pts) - 1):
        for j in range(4): a, b_ = i * 4 + j, i * 4 + (j + 1) % 4; f.append((a, b_, b_ + 4, a + 4))
    return netz(v, f, m)
def gleis(pts, m, schwellen=True, ab=0):
    band(pts, 0, 2.3, 0, .05, d.kies)
    if schwellen:
        s, k = 0, .0
        for i in range(1, len(pts)):
            (x0, z0), (x1, z1) = pts[i - 1], pts[i]; l = math.hypot(x1 - x0, z1 - z0)
            while k < s + l:
                t = (k - s) / l
                if k >= ab: kiste(x0 + (x1 - x0) * t, .05, z0 + (z1 - z0) * t, 1.75, .07, .24, d.holz, ry=math.degrees(math.atan2(x1 - x0, z1 - z0)))
                k += .56
            s += l
    for o in (-.52, .52): band(pts, o, .1, .12, .12, m)
G = lambda f, a, b, n: [(f(a + (b - a) * i / n), a + (b - a) * i / n) for i in range(n + 1)]
Z0 = .6
stamm = [(0, 5.5), (0, Z0)]; bogen = lambda s, w, e: (lambda z: s * w * (min(1, (Z0 - z) / 20)) ** e)
links = G(bogen(-1, 13, 1.45), Z0, -30, 60); rechts = G(bogen(1, 9.5, 1.45), Z0, -30, 60)
gleis(stamm, d.weg); gleis(links, d.schiene, ab=.6); gleis(rechts, d.weg)
for x in (-5.2, 5.6, 9.2, -9): gleis([(x, 4), (x, -40)], d.schiene)
# Fahrleitungsmasten
for z in (-5, -10.5, -17, -25):
    for x in (-7, 7.4): kiste(x, 0, z, .16, 5.2, .16, d.mast)
    kiste(.2, 5.0, z, 14.6, .16, .16, d.mast); kiste(.2, 4.5, z, 14.6, .07, .07, d.mast)
    for i in range(12): a = -7 + i * 1.2; rohr([(a, 4.53, z), (a + .6, 5.02, z), (a + 1.2, 4.53, z)], .03, d.mast, 4)
# Schilder an der Gabelung
def schild(x, z, t, m, ry):
    T = M(x, 0, z, 0, ry); rund(0, 0, 0, .045, 1.25, d.mast, seg=12, eltern=T); kiste(0, .92, .05, 1.0, .5, .06, m, fase=.03, eltern=T); o = schrift(t, 0, 0, 0, .3, d.weiss, font='titel', dick=.004); o.matrix_world = T @ M(0, 1.165, .092) @ Matrix.Rotation(rad(90), 4, 'X')
schild(-2.15, -3.3, 'nein', d.rot, 16); schild(.62, -5.6, 'ja', d.gruen, -4)
# Signal vorn
T = M(1.27, 0, 1.2, 0, -22); rund(0, 0, 0, .075, 3.2, d.mast, seg=16, eltern=T); kiste(0, 1.9, .05, .74, 1.42, .2, d.mast, fase=.05, eltern=T); kiste(0, 1.84, .02, .84, 1.54, .1, d.weiss, fase=.05, eltern=T)
for y, m in ((2.95, d.aus), (2.28, d.lampe)):
    rund(0, y - .03, .18, .235, .06, d.mast, rx=90, seg=36, eltern=T); rund(0, y - .04, .2, .2, .08, m, rx=90, seg=36, eltern=T)
    v, f = [], []
    for i in range(17): a = math.pi * (i / 16); v += [(.25 * math.cos(a), y + .25 * math.sin(a), .16), (.25 * math.cos(a), y + .25 * math.sin(a), .46), (.225 * math.cos(a), y + .225 * math.sin(a), .16), (.225 * math.cos(a), y + .225 * math.sin(a), .46)]
    for i in range(16): j = i * 4; f += [(j, j + 1, j + 5, j + 4), (j + 2, j + 6, j + 7, j + 3), (j + 1, j + 3, j + 7, j + 5)]
    o = netz(v, f, d.mast); o.matrix_world = T
random.seed(4)
for i in range(46):
    x = -46 + i * 2.05; h = random.uniform(2.4, 6.2); z = -62; kiste(x, 0, z, 2.1, h, 1, d.haus)
    if random.random() < .5: netz([(x - 1.1, h, z + .5), (x + 1.1, h, z + .5), (x, h + 1.5, z + .5)], [(0, 1, 2)], d.haus)
    for a in range(3):
        for b in range(int(h / .95)):
            if random.random() < .36: kiste(x - .62 + a * .62, .5 + b * .95, z + .6, .3, .5, .05, d.fenster)
d.kamera((-.15, 1.75, 5.0), (.3, 1.45, -3), 9, 50); d.sonne((-.75, .8, .25))
def hinten(xx, yy, s):
    b = np.broadcast_to(rgb('#1c2f94'), (*xx.shape, 3)).copy(); q = yy + (xx - .5) * .16; P = s.punkte(12, 45)
    b[(q - .62) / .3 > P] = rgb('#c93a78'); b[(q - .78) / .16 > P] = rgb('#ff7a4e'); m = scheibe(xx, yy, .27, .83, .235); b[m] = rgb('#ffe07a'); b[m & ((q - .86) / .18 > P)] = rgb('#ff9a52')
    r = np.random.default_rng(8)
    for _ in range(34): x, y = r.random(), .1 + r.random() * .42; k = .0022 + r.random() * .0026; b[(np.abs(xx - x) + np.abs(yy - y)) < k * 1.6] = rgb('#fff3cf')
    return b
def vorn(b, xx, yy, s): return streifen(titel(b, 'Die', 'Weiche', '#fffdf3', '#e2382a', '#0a0e2b', '#ffd23c', 1130), 1, 'if', 'Bedingungen', '#0a0e2b', '#fff6dc', ('#ffd23c', '#e2382a', '#4f6bdc'))
if __name__ == '__main__': d.drucken(hinten, vorn)
