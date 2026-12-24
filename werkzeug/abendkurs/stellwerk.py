from props import *
BUEHNE = dict(eye=(-1.75, 2.15, 5.4), yaw=0, pitch=0, t=.115, b=-.475, cx=-.065)
def szene(breite, proben, probe=False):
    neu(3); setze_dunst('#8a83b8', 22, 150, .78, .42)
    himmel('#0d1a4a', '#2b4d9a', '#ff9c66', .32); kamera(**BUEHNE, breite=breite)
    metall = mat('#2c3550', rau=.35, metall=.7, fleck=.15); holz = mat('#5b3526', rau=.5, fleck=.3, holz='x'); holzv = mat('#4a2c24', rau=.55, fleck=.3, holz='y'); lack = mat('#23585a', rau=.35, fleck=.12); messing = mat('#dba24a', rau=.3, metall=.9, fleck=.08); papier = mat('#f2e6c8', rau=.9, fleck=.05)
    # Pult: schräge Stellfläche rechts, davor Kante
    kiste(0, -.14, .2, 14, .14, 2.7, holz); kiste(0, -.24, 1.5, 14, .12, .1, mat('#7b4a2e', rau=.4, fleck=.2, holz='x')); kiste(0, -2.4, -.9, 16, 2.3, .12, lack)
    # Fensterband mit schlanken Sprossen
    Z = -2.2
    kiste(0, -.25, Z, 22, .12, .5, holz); kiste(0, 2.87, Z, 22, .5, .3, holzv)
    for x in (-9.2, -7.2, -5.1, -3.0, -.9, 1.3, 3.5, 5.7): kiste(x, -.2, Z, .1, 3.2, .12, holzv)
    kiste(0, 1.94, Z, 22, .05, .07, holzv)
    kiste(-9.6, -2.4, -.6, .3, 6, 4, mat('#1d2c46', rau=.9, fleck=.2))
    # Gleisfeld weit unten
    Y = -4.4
    kiste(0, Y - .1, -240, 900, .1, 480, mat('#4a4d70', rau=.9, fleck=.5, skala=1.2))
    schiene = mat('#dfe8fb', rau=.3, metall=.8, fleck=.05); schwelle = mat('#2c2433', rau=.9, fleck=.3)
    def gleis(f, z0=-5, z1=-120, n=60, enge=True):
        L = [[], []]
        for i in range(n + 1):
            t = (i / n) ** 1.6; z = z0 + (z1 - z0) * t; x = f(z); dx = (f(z - .1) - f(z + .1)) / -.2; l = math.hypot(1, dx)
            for s in (0, 1): L[s].append((x + (s - .5) * 1.0 / l, Y + .16, z - (s - .5) * dx / l))
        for s in (0, 1): rohr(L[s], .055, schiene, 5)
        z = z0
        while z > max(z1, -58):
            dx = (f(z - .1) - f(z + .1)) / -.2; kiste(f(z), Y, z, 1.9, .1, .3, schwelle, ry=math.degrees(math.atan(dx))); z -= .78
    w = lambda z, a, b: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (z - a) / (b - a))))
    mitte = lambda z: -2.2 - .012 * z
    gleis(mitte); gleis(lambda z: mitte(z) - 3.0 * w(z, -16, -40)); gleis(lambda z: mitte(z) + 3.1 * w(z, -22, -46))
    gleis(lambda z: mitte(z) - 6.4 + .0 * z); gleis(lambda z: mitte(z) + 6.6); gleis(lambda z: mitte(z) + 9.8); gleis(lambda z: mitte(z) - 9.8)
    # Signale
    def signal(x, z, h, farbe, k=60):
        rund(x, Y, z, .07, h, metall, seg=8); kiste(x, Y + h, z, .42, 1.0, .2, mat('#10131f', rau=.6, fleck=0))
        kugel(x, Y + h + (.72 if farbe == '#ff3b30' else .28), z + .12, .13, mat(farbe, licht=k), 12); lampe(x, Y + h + .6, z + 1.2, 90, farbe, .2)
        kiste(x, Y + h * .5, z + .1, .3, .42, .04, papier)
    signal(-4.6, -15, 3.1, '#ff3b30'); signal(1.3, -20, 3.3, '#3dff9a'); signal(-6.8, -34, 3.4, '#ff3b30', 80); signal(5.4, -31, 3.4, '#ff3b30', 80); signal(.3, -47, 3.6, '#3dff9a', 110)
    for i, (x, z) in enumerate([(-3.6, -13), (.3, -18.5), (-5.2, -24), (3.4, -27), (-1.2, -30), (2.2, -38)]): kiste(x, Y, z, .3, .34, .3, metall); kugel(x, Y + .4, z, .1, mat('#8fd0ff' if i % 2 else '#ffd27a', licht=40), 8)
    # Fahrleitung
    for z in (-14, -30, -48, -72):
        for x in (-13.5, 13): rund(x, Y, z, .13, 7.4, metall, seg=8)
        rohr([(-13.5, Y + 7.1, z), (13, Y + 7.1, z)], .07, metall, 6); rohr([(-13.5, Y + 6.5, z), (13, Y + 6.5, z)], .045, metall, 5)
        for i in range(14): x = -13 + i * 2; rohr([(x, Y + 6.5, z), (x + 1, Y + 7.1, z), (x + 2, Y + 6.5, z)], .025, metall, 4)
    for x in (-8.6, -2.0, 4.6, 7.8):
        p = []
        for a, b in ((-6, -14), (-14, -30), (-30, -48), (-48, -72), (-72, -110)): p += haengt((x - .012 * a, Y + 6.2, a), (x - .012 * b, Y + 6.2, b), .28, 8)
        rohr(p, .022, metall, 4)
    # wartender Zug links, Halle und Stadt hinten
    rotw = mat('#9e2b34', rau=.35, fleck=.12); crem = mat('#f0dcb4', rau=.45, fleck=.08); fl = mat('#ffcf7d', licht=7)
    for k in range(3):
        z = -24 - k * 13.4; x = 4.5 - .012 * z * 0 + .2; x = mitte(z) - 6.4
        kiste(x, Y + .5, z, 2.5, 1.5, 12.6, rotw, fase=.12); kiste(x, Y + 1.9, z, 2.5, 1.0, 12.6, crem, fase=.12); kiste(x, Y + 2.85, z, 2.2, .35, 12.4, metall, fase=.1)
        for i in range(9): kiste(x + 1.26, Y + 1.72, z - 5.2 + i * 1.3, .03, .78, .92, fl)
        kiste(x, Y + 1.8, z + 6.32, 1.7, .8, .03, fl)
    for s in (-1, 1): kugel(mitte(-17.6) - 6.4 + s * .8, Y + 1.0, -17.6, .14, mat('#fff2c8', licht=60), 10)
    halle = mat('#4b4f7c', rau=.8, fleck=.2)
    for i in range(5):
        cx = -16 + i * .0; z = -44 - i * 7
        dreh(-19, Y, z, [(7.2, 0), (7.2, .3)], halle, 4) if False else None
    for i, (x, w_, h, c) in enumerate([(-24, 7, 7, '#54609a'), (-16.5, 5, 9.5, '#475492'), (17, 6, 8, '#4c5894'), (24, 7, 10.5, '#5563a0'), (32, 7, 7.5, '#4c5894'), (-33, 8, 8.5, '#4c5894')]): haus(x, -78 + (i % 3) * 5, w_, h, 5, c, '#38406f', etagen=4, achsen=5, hell=.4, seed=i, y0=Y, staerke=4.)
    for i in range(16): x = -40 + i * 5.4; haus(x, -112, 5, 5.5 + (i * 37 % 5), 4, '#5a68a4', '#46518a', etagen=3, achsen=4, hell=.35, seed=i + 40, y0=Y, staerke=3.)
    # Riesenrad am Horizont: der nächste Ort
    R, cx, cy, cz = 7.0, -4.9, Y + 12.2, -128
    b1, b2 = mat('#ffb86a', licht=15), mat('#ff6f9a', licht=13)
    for i in range(44): a = TAU * i / 44; kugel(cx + R * math.cos(a), cy + R * math.sin(a), cz, .3, b1 if i % 2 else b2, 6)
    for i in range(12):
        a = TAU * i / 12
        for k in (.3, .55, .8): kugel(cx + R * k * math.cos(a), cy + R * k * math.sin(a), cz, .17, b1, 6)
    for s in (-1, 1): rohr([(cx, cy, cz), (cx + s * 4, Y, cz)], .25, mat('#39406f'))
    # Hebelbank links: ruhige Silhouetten hinter dem Code
    kiste(-5.6, -1.2, -.2, 4.6, .92, .75, lack, fase=.03); kiste(-5.6, -.28, -.2, 4.7, .06, .85, messing)
    for i in range(11):
        x = -7.6 + i * .4; n = -16 if i in (3, 7) else 12; T = M(x, -.25, -.2, n)
        rund(0, 0, 0, .026, 1.12, mat('#aeb9d6', rau=.25, metall=.9, fleck=0), seg=8, eltern=T); rund(0, 1.0, 0, .042, .3, [mat('#c23a34', rau=.35), mat('#2f62c4', rau=.35), mat('#e7e2d2', rau=.35)][(i * 2) % 3], seg=12, eltern=T); kiste(0, .74, .05, .03, .24, .02, metall, eltern=T)
        kiste(x, -.62, .19, .24, .15, .02, papier)
    # Lampe, Meldebuch, Tasse, Telefon
    lx, lz = 2.95, -.7
    rund(lx, 0, lz, .22, .05, lack, r2=.18); rohr([(lx, .04, lz), (lx + .06, .75, lz), (lx - .12, 1.28, lz + .1), (lx - .42, 1.42, lz + .22)], .022, messing, 8)
    o = dreh(0, 0, 0, [(.06, .16), (.11, .15), (.3, -.08), (.29, -.09), (.1, .12), (0, .13)], lack, 26); o.matrix_world = M(lx - .52, 1.36, lz + .27, 18, 0, 22); kugel(lx - .5, 1.33, lz + .29, .085, mat('#ffe0a0', licht=50), 12); lampe(lx - .54, 1.22, lz + .32, 60, '#ffc47a', .1)
    kiste(-1.72, 0, .62, .8, .03, .56, mat('#7a2430', fleck=.1), ry=12); kiste(-1.72, .03, .62, .76, .03, .53, papier, ry=12)
    dreh(-2.55, 0, .25, [(0, 0), (.12, 0), (.14, .26), (.125, .26), (.11, .03), (0, .03)], mat('#e8e2d0', rau=.3, fleck=.05), 22)
    katze(-3.62, -.13, Z + .2, 1.0, 0, '#141a2c')
    for i in range(26): x = -150 + i * 12; haus(x, -176 - (i % 4) * 6, 11, 9 + (i * 29 % 6), 8, '#6a76b0', '#525c96', etagen=3, achsen=4, hell=.3, seed=i + 80, y0=Y, staerke=2.6)
    # Licht
    lampe(-14, 9, -90, .55, '#ff9d6a', 4, 'SUN', (0, 0, 0)); lampe(-3, 3.4, 5.5, 70, '#4a78d8', 1.6); lampe(-2.4, -.4, -9, 260, '#ffb26a', 1.2); lampe(6, 1.5, -22, 800, '#ffb775', 1.5); lampe(-7.6, 1.6, .8, 14, '#5f8fff', .5); lampe(-5.2, 2.3, 2.6, 34, '#9fb8ff', .7); lampe(-3.4, .9, .9, 9, '#ffc58a', .3); lampe(-9, 5, -16, 900, '#8fa8ff', 1.5); lampe(3, 6, -34, 1500, '#ffc58a', 1.5); lampe(-6, 6, -58, 1800, '#ffb27a', 1.5); lampe(14, 6, -20, 900, '#8fa8ff', 1.5)
    if probe:
        T = M(0, .42, .1, 24); kiste(0, 0, 0, 2.7, .16, 1.75, mat('#4f8f5a'), eltern=T); kiste(0, .16, -.7, 1.9, .95, .1, metall, eltern=T)
def himmelbild(h, w):
    b = verlauf(h, w, [(0, '#16276a'), (.09, '#3d5cad'), (.155, '#c98a9c'), (.2, '#ffa468'), (.24, '#ffc98a'), (1, '#ffc98a')]) * .95
    b = sterne(b, 60, 9, .1, .7)
    b = wolken(b, 31, .1, .56, .1, '#ffb08c', '#4a5aa0', -.05, .22, (4.6, 1), (.0, .02), .85, .3)
    return b
if __name__ == '__main__':
    B, S = int(sys.argv[1]), int(sys.argv[2]); probe = len(sys.argv) > 3 and 'p' in sys.argv[3]
    szene(B, S, probe); a = rendern('stellwerk', S)
    entwickeln(a, 'stellwerk', licht=1.25, schein=.1, schwelle=1.5, satt=1.12, kontrast=1.05, schatten=(.0, .015, .07), hinten=himmelbild(*a.shape[:2]), links=.12)
