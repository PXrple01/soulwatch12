from props import *
BUEHNE = dict(eye=(-3.0, 2.15, 8.6), yaw=0, pitch=0, t=.155, b=-.325, cx=.06)
def szene(breite, proben, probe=False):
    neu(4); setze_dunst('#5b3a6e', 14, 60, .62, .5)
    himmel('#2a2358', '#7a3f7c', '#f08a5c', .55)
    kamera(**BUEHNE, breite=breite)
    boden = pflaster('#6a5470', '#1c1428', 2.6, (.07, .5), .5, (1, 1, 1), .42, .7)
    kiste(0, -.1, -40, 220, .1, 140, boden)
    # Pfützen
    pf = mat('#141225', rau=.05, fleck=0, spec=1.)
    for i in range(9):
        x, z = random.uniform(-9, 9), random.uniform(-14, 6.5); dreh(x, .001, z, [(0, .0), (random.uniform(.25, .9), .0)], pf, 18, random.uniform(1, 2.4), random.uniform(.35, .7))
    holz = mat('#5a3a34', rau=.7); dunkel = mat('#241a30', rau=.8); creme = mat('#ffe9c4', rau=.7, fleck=.08); rot = mat('#d8433f', rau=.65, fleck=.12)
    blau = mat('#3557b8', rau=.65, fleck=.12); petrol = mat('#1f8f8f', rau=.65, fleck=.12); gold = mat('#e8a33c', rau=.4, metall=.6)
    birne = mat('#ffd38a', licht=26); birne2 = mat('#ff9d5a', licht=20); warm = mat('#ffbe6b', licht=5.5); rosa = mat('#ff6f8f', licht=9)
    def bude(x, z, w, d, h, a, b, ry, schild=None, sf=None):
        T = M(x, 0, z, 0, ry, 0)
        kiste(0, 0, -d * .5, w, h, .05, holz, eltern=T); kiste(-w / 2, 0, 0, .05, h, d, holz, eltern=T); kiste(w / 2, 0, 0, .05, h, d, holz, eltern=T)
        kiste(0, 0, d * .42, w, h * .38, .12, a, eltern=T); kiste(0, h * .38, d * .44, w * 1.02, .03, .26, creme, eltern=T)
        n = max(4, int(w / .17)); 
        for i in range(n):  # Volants
            c = a if i % 2 else b; sx = w * 1.12 / n; xx = -w * .56 + sx * (i + .5)
            o = kiste(xx, 0, 0, sx * .985, .02, d * 1.2, c); o.matrix_world = T @ M(xx, h * 1.12, d * .18, 22, 0, 0) @ Matrix.Diagonal((sx * .985, d * 1.25, .02, 1))
            o = kiste(xx, 0, 0, sx * .985, .13, .015, c); o.matrix_world = T @ M(xx, h * .9, d * .76, 0, 0, 0) @ Matrix.Diagonal((sx * .985, .015, .13, 1))
        kiste(0, h * .42, -d * .44, w * .94, h * .5, .02, warm, eltern=T)
        for i in range(int(w / .13)):  # Ware
            xx = -w * .44 + i * .13; kugel(xx, h * .46, -d * .1 + random.uniform(-.1, .1), random.uniform(.035, .06), random.choice([rot, creme, petrol, gold]), 10, eltern=T)
        for i in range(int(w / .16) + 1): kugel(-w * .55 + i * .16, h * .83, d * .78, .017, birne, 8, eltern=T)
        if schild:
            p = T @ P(0, h * 1.32, d * .55); kiste(0, h * 1.2, d * .5, w * .8, .26, .04, dunkel, eltern=T)
            q = schrift(schild, p.x, p.z, -p.y, .15, sf or mat('#ffb06a', licht=6), ry=ry)
    # Gasse aus Buden, auf das Riesenrad zu
    farben = [(rot, creme), (blau, creme), (petrol, creme), (gold, creme), (rot, creme), (blau, creme)]
    for i in range(6):
        a, b = farben[i]; z = -1.5 - i * 3.1
        bude(-4.1 - i * .42, z, 2.4, 1.1, 1.05, a, b, 62, ['Lose', None, 'Mandeln', None, None, None][i])
        a, b = farben[(i + 2) % 6]
        bude(4.6 + i * 1.1 if i else 5.9, z - 2.2, 2.4, 1.1, 1.05, a, b, -52, [None, 'Waffeln', None, None, None, None][i], mat('#ffd38a', licht=7))
    # Riesenrad
    R, cx, cy, cz = 7.2, .6, 8.1, -44
    stahl = mat('#53407a', rau=.5); 
    for zz in (-.5, .5):
        for r in (R, R * .82): rohr([(cx + r * math.cos(a), cy + r * math.sin(a), cz + zz) for a in np.linspace(0, TAU, 73)], .07, stahl)
        for i in range(20): a = TAU * i / 20; rohr([(cx, cy, cz + zz), (cx + R * math.cos(a), cy + R * math.sin(a), cz + zz)], .035, stahl, 5)
        rohr([(cx - 3.4, 0, cz + zz * 3), (cx, cy, cz + zz), (cx + 3.4, 0, cz + zz * 3)], .16, stahl)
    for i in range(20):
        a = TAU * (i + .5) / 20; x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        kiste(x, y - .95, cz, .72, .6, .8, [rot, blau, petrol, gold][i % 4]); kiste(x, y - .35, cz, .82, .1, .9, creme)
        for k in range(4): b = a + TAU / 20 * (k / 4); kugel(cx + R * math.cos(b), cy + R * math.sin(b), cz + .6, .085, birne if k % 2 else rosa, 8)
        for k in range(1, 7): kugel(cx + R * k / 7 * math.cos(a), cy + R * k / 7 * math.sin(a), cz + .6, .05, birne2, 6)
    lampe(cx, cy, cz + 6, 900, '#ffb070', 1)
    # Lichterketten
    for (a, b, d) in [((-6.2, 3.0, 3.2), (-.4, 3.3, -4.5), .55), ((-.4, 3.3, -4.5), (7.2, 3.1, 1.2), .6), ((-6.4, 2.6, -5), (4.8, 2.9, -8.5), .5), ((-5.8, 2.6, -11), (6.5, 2.6, -13), .45), ((-7, 2.5, -2), (5.2, 2.7, -5.2), .5)]:
        q = haengt(a, b, d, 34); rohr(q, .008, dunkel, 4)
        for i, p in enumerate(q[1:-1]): kugel(p[0], p[1] - .05, p[2], .032, birne, 8)
    for x, z in [(-.4, -4.5), (4.8, -8.5), (-5.8, -11)]: rund(x, 0, z, .035, 3.35, dunkel, seg=8)
    # Zelt links vorn: ruhige dunkle Fläche für den Code
    zelt = mat('#4d2f7c', rau=.9, fleck=.25); zelt2 = mat('#c98a86', rau=.9, fleck=.2)
    v, f = [], []; n = 18
    for i in range(n + 1):
        t = i / n; x = -9.8 + t * 5.95; w = .07 * math.sin(i * math.pi); v += [(x, 0, 2.7 + t * 1.2), (x + .05, 2.05 - .1 * math.sin(t * math.pi), 2.5 + t * 1.1), (-7.2 + (x + 7.2) * .12, 4.4, 1.2)]
    for i in range(n): a, b = i * 3, i * 3 + 3; netz([v[a], v[b], v[b + 1], v[a + 1]], [(0, 1, 2, 3)], zelt if i % 2 else zelt2); netz([v[a + 1], v[b + 1], v[b + 2]], [(0, 1, 2)], zelt if i % 2 else zelt2)
    for i in range(n): x0, x1 = v[i * 3 + 1], v[i * 3 + 4]; kiste((x0[0] + x1[0]) / 2, x0[1] - .13, (x0[2] + x1[2]) / 2 + .02, (x1[0] - x0[0]) * .98, .14, .02, zelt2 if i % 2 else zelt, ry=-10)
    lampe(-4.9, 1.6, 7.4, 15, '#7f6bff', .8); lampe(-3.2, 2.5, 5.2, 7, '#ffb070', .4)
    # Budenzeile quer hinten, Ballons, Wimpel
    for i, (x, z, ry) in enumerate([(-5.2, -20, 14), (-2.0, -21.5, 6), (4.2, -21, -8), (7.4, -19.5, -14), (10.8, -17.5, -22)]): a, b = farben[(i * 2 + 1) % 6]; bude(x, z, 2.7, 1.2, 1.25, a, b, ry)
    bx, bz = -1.15, -3.4; r = random.Random(8); kiste(bx, .12, bz, .62, .42, .42, rot); kiste(bx, .54, bz, .7, .03, .5, creme)
    for s in (-1, 1): rund(bx + s * .22, 0, bz + .24, .13, .03, dunkel, rx=90)
    for i in range(17):
        a, q = r.uniform(0, TAU), r.uniform(0, .48) ** .8; p = (bx + q * math.cos(a), 1.75 + r.uniform(-.28, .42) - q * .3, bz + q * math.sin(a) * .7); c = [rot, blau, petrol, gold, mat('#ff86a0', rau=.3), creme][i % 6]
        kugel(*p, .135, mat(['#e8413f', '#3f6be0', '#25a79f', '#f2b23c', '#ff86a0', '#fff0d0'][i % 6], rau=.22, fleck=.04, spec=.7), 16, 1.18); rohr([(p[0], p[1] - .15, p[2]), (bx, .6, bz)], .004, creme, 3)
    for (a, b) in [((-.4, 2.9, -4.5), (4.8, 2.75, -8.5)), ((-5.6, 2.3, -7), (-.4, 2.9, -4.5))]:
        q = haengt(a, b, .5, 22)
        for i in range(1, 22): c = [rot, creme, blau, gold, petrol][i % 5]; x, y, z = q[i]; netz([(x - .09, y, z), (x + .09, y, z), (x, y - .24, z)], [(0, 1, 2)], c)
    # Stadtrand: Häuser, Bäume, Kirchturm
    for i in range(17): x = -40 + i * 5.2; haus(x, -66 - (i % 3) * 3, 4.8, 3.6 + (i * 31 % 5) * .8, 3.4, ['#7a4a7c', '#8a5478', '#6a4680'][i % 3], '#4a2c5c', etagen=3, achsen=4, hell=.42, seed=i + 5, staerke=3.4)
    kiste(-13, 0, -72, 2.6, 11, 2.6, mat('#6a4680')); dreh(-13, 11, -72, [(1.9, 0), (1.1, 1.2), (0, 6)], mat('#3f7f86', fleck=.2), 8, glatt=False)
    for i in range(22): baum(-30 + i * 2.9 + r.uniform(-1, 1), -57 + r.uniform(-3, 3), r.uniform(3.4, 5.6), '#33305a', seed=i, n=7)
    katze(1.55, 0, 3.0, .62, 20, schwanz=2)
    # Licht vom Karussellplatz
    lampe(.6, 3.2, 1.6, 90, '#ffb469', .5); lampe(-1.8, 2.4, -3, 70, '#ff9a5e', .4); lampe(2.6, 2.6, -7, 120, '#ffb070', .5); lampe(-3.4, 2.3, -9, 110, '#ff8f6a', .5)
    lampe(-14, 16, -30, 1.1, '#ff9e80', 3, 'SUN', (0, 0, 0))
    if probe:
        rund(0, 0, 0, 1.0, .18, creme); rund(0, .18, 0, .3, 1.5, rot); rund(0, 1.65, 0, 1.15, .5, blau, .05)
def himmelbild(h, w):
    b = verlauf(h, w, [(0, '#1b1a4a'), (.13, '#3a2a6b'), (.24, '#a5507f'), (.325, '#ff9a63'), (.4, '#ffd08a'), (1, '#ffd08a')]) * 1.05
    b = sterne(b, 90, 5, .2, .8)
    b = wolken(b, 11, .16, .62, .13, '#ff9f86', '#5d3a78', -.05, .33, (3.4, 1), (.0, .03), .9, .3)
    return wolken(b, 23, .09, .56, .1, '#ffc48e', '#8a4a80', .12, .36, (4.6, 1), (.0, .02), .8, .35)
if __name__ == '__main__':
    B, S = int(sys.argv[1]), int(sys.argv[2]); probe = len(sys.argv) > 3 and 'p' in sys.argv[3]
    szene(B, S, probe); a = rendern('jahrmarkt', S)
    entwickeln(a, 'jahrmarkt', licht=1.0, schein=.1, schwelle=1.6, satt=1.12, kontrast=1.05, schatten=(.03, .0, .06), hinten=himmelbild(*a.shape[:2]), links=.12)
