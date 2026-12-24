from props import *
BUEHNE = dict(eye=(-1.55, 2.25, 6.0), yaw=0, pitch=0, t=.125, b=-.415, cx=-.085)
def szene(breite, proben, probe=False):
    neu(2); himmel('#25506b', '#e58a4f', '#ffb35c', .35); kamera(**BUEHNE, breite=breite)
    nuss = mat('#7d4b2a', rau=.42, fleck=.3, holz='x', skala=1.4); nussz = mat('#7a4a2b', rau=.45, fleck=.3, holz='y', skala=1.4); eiche = mat('#a8703a', rau=.45, fleck=.28, holz='x', skala=1.8); tief = mat('#4a2c20', rau=.6, fleck=.3, holz='y')
    messing = mat('#d9a441', rau=.28, metall=.9, fleck=.1); papier = mat('#f3e3bd', rau=.9, fleck=.08); wand = mat('#2f827c', rau=.9, fleck=.2, skala=.8); leiste = mat('#7b4524', rau=.4, fleck=.25, holz='x')
    # Tresen: hier steht die Schublade
    kiste(0, -.12, .35, 16, .12, 2.9, nuss); kiste(0, -.2, 1.72, 16, .08, .12, eiche); kiste(0, -2, -.9, 16, 1.9, .1, tief)
    Z = -4.6
    kiste(-10.2, -2, Z - .5, 12, 8, .1, wand); kiste(7.6, -2, Z - .5, 17.2, 8, .1, wand); kiste(-2.6, 3.1, Z - .5, 3.18, 3, .1, wand); kiste(-2.65, -2.4, Z - .3, 4, 1.9, .1, wand)
    # Schubladenwand, links und rechts vom Fenster
    def schrank(x0, x1, dk=1.):
        w = x1 - x0; n = int(round(w / .62)); q = w / n
        kiste((x0 + x1) / 2, -2, Z - .12, w + .12, 4.5, .5, nussz)
        for r in range(9):
            for c in range(n):
                x, y = x0 + q * (c + .5), -1.75 + r * .4
                auf = .22 if (r, c) in ((7, 1), (5, 8)) and x0 > -1 else 0
                kiste(x, y, Z + .14 + auf, q * .93, .355, .07 + auf, eiche, fase=.012)
                kiste(x, y + .2, Z + .185 + auf * 1.5, q * .42, .105, .012, messing); kiste(x, y + .216, Z + .193 + auf * 1.5, q * .35, .073, .008, papier); kugel(x, y + .1, Z + .205 + auf * 1.5, .026, messing, 10)
        kiste((x0 + x1) / 2, 1.93, Z + .1, w + .3, .12, .95, leiste); kiste((x0 + x1) / 2, 2.02, Z + .1, w + .2, .05, .85, nuss)
        r = random.Random(int(x0 * 10)); farben = ['#8c2f39', '#2f6f73', '#c98a2b', '#3f4f87', '#6d8f4e', '#d9c08b', '#7d4a86', '#b7532f']
        x = x0 + .15
        while x < x1 - .1:
            rr = r.uniform(.09, .15); glas(x + rr, 2.07, Z + .15 + r.uniform(-.1, .15), rr, r.uniform(.36, .62), r.choice(farben)); x += rr * 2 + r.uniform(.03, .1)
        kiste((x0 + x1) / 2, 2.82, Z + .05, w + .2, .07, .7, leiste)
    schrank(-10.6, -4.45); schrank(-.8, 6.6)
    # Fenster zur Straße, Rundbogen
    fx, fw = -2.62, 3.05
    for s in (-1, 1): kiste(fx + s * fw / 2, -2, Z + .1, .2, 5.4, .55, nussz)
    kiste(fx, -.55, Z + .15, fw, .14, .75, leiste)
    for i in (-1, 0, 1): kiste(fx + i * fw / 4, -.4, Z + .05, .055, 4.4, .06, nussz)
    for y in (.55, 1.55, 2.5): kiste(fx, y, Z + .05, fw, .05, .06, nuss)
    kiste(fx, 2.96, Z + .12, fw + .5, .26, .62, leiste); kiste(fx, 3.22, Z + .14, fw + .66, .07, .74, nuss)
    schrift('EKEHTOPA', fx, 2.12, Z + .0, .34, mat('#e9b85c', rau=.3, metall=.6, fleck=0), dick=.012) if False else None
    # Fensterbank: Pflanzen und Katze
    for x, h in ((-3.86, .5), (-1.5, .42)):
        rund(x, -.41, Z + .28, .13, .24, mat('#b4532f', fleck=.2), r2=.17, seg=16)
        for k in range(26): a = random.uniform(0, TAU); q = random.uniform(.05, .3); rohr([(x, -.2, Z + .28), (x + q * .5 * math.cos(a), -.1 + h * .6, Z + .28 + q * .4 * math.sin(a)), (x + q * math.cos(a), -.2 + h * random.uniform(.6, 1.2), Z + .28 + q * math.sin(a))], .02, mat('#3f7a4c', fleck=.4, skala=6), 4, .006)
    katze(-3.12, -.41, Z + .32, 1.12)
    # Draußen: Straße, Häuser, Bahnhofsturm mit Uhr
    for i, (x, w, h, c, d) in enumerate([(-11.4, 2.6, 4.2, '#d98e5c', '#7a3a34'), (-8.6, 2.5, 3.4, '#c97b5e', '#5f3440'), (-1.6, 2.4, 3.7, '#d49a6a', '#74383a'), (1.0, 2.6, 4.4, '#b8695a', '#5c3038')]):
        haus(x, -17 + (i % 2), w, h, 2.2, c, d, etagen=3, achsen=4, hell=.35, seed=i + 3, licht='#ffcf6e', staerke=3.2, y0=-2.6)
    tx = -4.7; kiste(tx, -2.6, -20, 1.15, 6.1, 1.15, mat('#a8584a', fleck=.25, skala=3)); dreh(tx, 3.5, -20, [(.95, 0), (.9, .12), (.05, 1.7), (0, 1.8)], mat('#3f6f6c', fleck=.3), 4)
    rund(tx, 2.4, -19.37, .42, .05, mat('#fff0c8', licht=3.4), rx=90, seg=30); zg = mat('#2a1c26', fleck=0); kiste(tx, 2.42, -19.3, .045, .3, .02, zg); kiste(tx + .09, 2.36, -19.3, .2, .05, .02, zg, rz=-24)
    kiste(tx, -2.6, -19.6, 7.5, 2.5, 1.5, mat('#9c5548', fleck=.25)); 
    for i in range(9): kiste(tx - 3.3 + i * .82, -1.2, -18.82, .46, .85, .03, mat('#ffc861', licht=3.4))
    kiste(0, -2.7, -12, 40, .1, 16, mat('#7a5a62', fleck=.3)); laterne(-4.55, -9.5, 3.5, watt=0, y0=-2.6); laterne(-2.2, -13, 3.5, watt=0, y0=-2.6)
    # Schreibtischlampe mit grünem Schirm
    lx, lz = -1.72, -.2
    rund(lx, 0, lz, .23, .05, messing, r2=.2, seg=28); rund(lx, .05, lz, .022, .72, messing, seg=10); rohr([(lx, .76, lz), (lx, .84, lz + .03), (lx, .86, lz + .1)], .02, messing, 8)
    v, f = [], []; n = 14
    for i in range(n + 1):
        a = -1.25 + 2.5 * i / n
        for s in (-1, 1): v.append((lx + s * (.4 - .03 * abs(a)), .74 + .16 * math.cos(a), lz + .1 + .19 * math.sin(a)))
    netz(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], mat('#0f7a4f', rau=.15, fleck=.1, spec=.9), True)
    rohr([(lx - .28, .77, lz + .1), (lx + .28, .77, lz + .1)], .028, mat('#ffe2a0', licht=60), 8); lampe(lx, .7, lz + .12, 34, '#ffc674', .12)
    # Waage, Mörser, Bücher, Zettel
    wx, wz = -3.85, -.5
    rund(wx, 0, wz, .2, .05, messing, r2=.16); rund(wx, .05, wz, .025, .85, messing, seg=10); rohr([(wx - .42, .93, wz), (wx, .87, wz), (wx + .42, .83, wz)], .018, messing, 8); kugel(wx, .92, wz, .045, messing, 12)
    for s, y in ((-1, .93), (1, .83)):
        for k in range(3): a = TAU * k / 3; rohr([(wx + s * .42, y, wz), (wx + s * .42 + .17 * math.cos(a), y - .45, wz + .17 * math.sin(a))], .006, messing, 4)
        dreh(wx + s * .42, y - .5, wz, [(0, 0), (.1, .008), (.19, .05), (.185, .055), (.1, .02), (0, .012)], messing, 24)
    dreh(-4.9, 0, .1, [(0, 0), (.13, 0), (.12, .05), (.2, .16), (.22, .3), (.19, .3), (.16, .12), (0, .1)], mat('#d8d2c2', rau=.3, fleck=.12), 26); rohr([(-4.87, .12, .1), (-4.7, .5, .02)], .028, mat('#d8d2c2', rau=.3), 8, .04)
    for i, (c, w) in enumerate([('#7a2430', .62), ('#1f4f5c', .56), ('#b9812f', .5)]): kiste(-2.35 + i * .02, i * .085, .7, w, .085, .42, mat(c, fleck=.15), ry=[8, -5, 14][i]); kiste(-2.35 + i * .02 + .01, i * .085 + .012, .71, w * .97, .06, .42, papier, ry=[8, -5, 14][i])
    for i in range(5): kiste(-1.55 + i * .13, .001 + i * .002, .95 + (i % 2) * .09, .2, .003, .28, papier, ry=-20 + i * 14)
    # Licht: Abendsonne durchs Fenster, kühles Fülllicht
    lampe(-9, 4.4, -26, 4.2, '#ff9a4a', 1.2, 'SUN', (-.6, -.4, -1)); lampe(-2.6, 1.6, Z - .6, 190, '#ff9f55', 1, 'AREA', (-1.2, .2, 4), w=2.9, h=3.2)
    lampe(-4, 4.5, 6, 330, '#86c3cf', 1.8); lampe(1, 5.4, 5.5, 340, '#cfe6ea', 1, 'AREA', (-1, .4, -4.6), w=7, h=2.4); lampe(3.2, 2.6, -2.8, 46, '#ffc98a', .5); lampe(2.9, 3.4, 3.4, 120, '#ffb469', .6); lampe(-6.5, 3.2, -2.6, 40, '#3f8f9c', .8)
    if probe:
        kiste(0, 0, 0, 1.75, 1.7, .95, eiche)
def himmelbild(h, w):
    b = verlauf(h, w, [(0, '#e06f45'), (.2, '#ff9a55'), (.5, '#ffd58a'), (1, '#ffe2a6')]) * 1.25
    return wolken(b, 7, .12, .6, .1, '#ffe0a8', '#c9604f', -.05, .6, (3.2, 1), (.0, .02), .85, .4)
if __name__ == '__main__':
    B, S = int(sys.argv[1]), int(sys.argv[2]); probe = len(sys.argv) > 3 and 'p' in sys.argv[3]
    szene(B, S, probe); a = rendern('apotheke', S)
    entwickeln(a, 'apotheke', licht=1.15, schein=.1, schwelle=1.5, satt=1.1, kontrast=1.06, schatten=(.0, .025, .05), hinten=himmelbild(*a.shape[:2]), links=.15)
