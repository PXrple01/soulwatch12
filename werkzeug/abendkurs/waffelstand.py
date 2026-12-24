from props import *
BUEHNE = dict(eye=(-1.75, 2.0, 5.2), yaw=0, pitch=0, t=.125, b=-.42, cx=0)
def szene(breite, proben, probe=False):
    neu(5); setze_dunst('#7f9fd6', 12, 70, .6, .5)
    himmel('#15306f', '#3b62a8', '#8fa8d8', .55); kamera(**BUEHNE, breite=breite)
    holz = mat('#8a5230', rau=.6, fleck=.32, holz='x', skala=1.4); holzv = mat('#6e3f27', rau=.65, fleck=.32, holz='y', skala=1.2); dunkel = mat('#4a2a1e', rau=.7, fleck=.3, holz='x'); rot = mat('#c8372f', rau=.6, fleck=.1); creme = mat('#fff0d2', rau=.7, fleck=.05)
    schnee = mat('#e8f0ff', rau=.7, fleck=.07, skala=.8); stahl = mat('#c9cfda', rau=.22, metall=.95, fleck=.05); messing = mat('#dba24a', rau=.3, metall=.9, fleck=.06); schiefer = mat('#33504f', rau=.85, fleck=.35, skala=1.6)
    birne = mat('#ffd48c', licht=30); warm = mat('#ffc166', licht=5)
    # Theke
    for i in range(6): kiste(0, -.1, -1.0 + i * .5, 15, .1, .485, holz)
    kiste(0, -.3, 1.93, 15, .25, .1, dunkel); kiste(0, -2.6, -1.15, 15, 2.5, .1, dunkel)
    for i in range(30): kiste(-7 + i * .5, .002, -1.16, .5, .035, .05, schnee)
    # Budenrahmen, Dachkante, Volants
    for x in (-3.05, 3.5): kiste(x, -1, -1.2, .2, 5, .2, holzv)
    kiste(0, 2.62, -1.2, 15, .22, .24, dunkel)
    for i in range(34):
        c = rot if i % 2 else creme; x = -7 + i * .42
        kiste(x, 2.44, -1.36, .415, .22, .02, c); rund(x, 2.36, -1.36, .207, .02, c, rx=90, seg=18)
        o = kiste(x, 0, 0, .415, .02, 1.4, c); o.matrix_world = M(x, 2.86, -2.0, 18) @ Matrix.Diagonal((.415, 1.4, .02, 1))
    for i in range(15): kiste(-7 + i * 1., 2.68, -1.9, .98, .03, 1.5, schnee, rx=18)
    # Tafel links: hier steht später der Code
    kiste(-4.75, -.02, -.98, 3.0, 2.62, .08, holzv); kiste(-4.75, .09, -.94, 2.76, 2.4, .06, schiefer)
    for i in range(5): kiste(-8.2 + i * .0, 0, -1.05, .1, 3, .1, holzv)
    kiste(-8.0, -1, -1.12, 3.4, 5, .08, holzv)
    # Werkzeug an der Leiste über der Tafel
    # Lampen
    for x, z, y in ((-1.95, -.7, 2.02), (.9, -.75, 2.2)):
        rohr([(x, 3.2, z), (x, y + .3, z)], .012, dunkel, 5); dreh(x, y, z, [(.05, .32), (.07, .24), (.27, .06), (.3, 0), (.285, 0), (.24, .06), (.05, .2)], mat('#1f6b62', rau=.3, fleck=.08), 28); kugel(x, y + .04, z, .085, birne, 14); lampe(x, y - .08, z, 60, '#ffc27a', .1)
    q = haengt((-3.0, 2.5, -1.15), (3.4, 2.5, -1.15), .16, 26); rohr(q, .008, dunkel, 4)
    for p in q[1:-1]: kugel(p[0], p[1] - .05, p[2], .028, birne, 8)
    # Schüssel mit Teig, Kelle, Teller, Streuer
    dreh(-1.42, 0, .35, [(0, 0), (.17, 0), (.2, .03), (.36, .2), (.42, .34), (.4, .35), (.34, .22), (.0, .2)], mat('#3565b8', rau=.25, fleck=.08), 32); dreh(-1.42, .23, .35, [(0, .03), (.352, .03)], mat('#ffe7ae', rau=.35, fleck=.05), 28)
    rohr([(-1.3, .3, .3), (-1.05, .62, .16), (-.92, .78, .08)], .017, stahl, 8)
    for i in range(7): rund(-2.35, i * .028, .15, .3 - .002 * i, .022, creme, r2=.32, seg=28)
    for i in range(4):
        w = mat('#d98b34', rau=.6, fleck=.3, skala=7); T = M(-2.35 + .02 * (i % 2), .2 + i * .055, .15, 0, i * 25, 0); kiste(0, 0, 0, .4, .05, .4, w, eltern=T)
        for a in (-.12, 0, .12): kiste(a, .05, 0, .025, .018, .38, w, eltern=T); kiste(0, .05, a, .38, .018, .025, w, eltern=T)
    rund(-.98, 0, 1.0, .11, .3, stahl, seg=20); kugel(-.98, .3, 1.0, .108, stahl, 18, .7)
    dreh(2.05, 0, -.3, [(0, 0), (.17, 0), (.18, .3), (.15, .36), (0, .36)], mat('#9e1f33', rau=.12, fleck=.3, skala=9, spec=.9), 22); rund(2.05, .36, -.3, .16, .06, creme)
    # Platz im Schnee
    Y = -2.6; kiste(0, Y - .1, -50, 200, .1, 98, schnee)
    for i in range(24): kugel(random.uniform(-16, 16), Y - .1, random.uniform(-34, -6), random.uniform(.7, 1.9), schnee, 14, .22)
    def stand(x, z, w, a, b, ry, sch=None):
        T = M(x, Y, z, 0, ry, 0); kiste(0, 0, -.6, w, 2.1, .1, holzv, eltern=T); kiste(0, 0, .5, w, .9, .12, holz, eltern=T)
        for s in (-1, 1): kiste(s * w / 2, 0, 0, .1, 2.2, 1.2, holzv, eltern=T)
        kiste(0, .9, -.5, w * .95, 1.15, .05, warm, eltern=T)
        n = int(w / .32)
        for i in range(n): xx = -w / 2 + w / n * (i + .5); kiste(xx, 1.95, 1.02, w / n * .98, .28, .03, a if i % 2 else b, eltern=T)
        v = [(-w * .56, 2.2, 1.0), (w * .56, 2.2, 1.0), (w * .56, 3.1, -.1), (-w * .56, 3.1, -.1), (-w * .56, 2.2, -1), (w * .56, 2.2, -1)]
        o = netz(v, [(0, 1, 2, 3), (3, 2, 5, 4), (0, 3, 4), (1, 5, 2)], schnee); o.matrix_world = T
        for i in range(int(w / .3)): kugel(-w / 2 + .15 + i * .3, 1.86, 1.06, .045, birne, 8, eltern=T); kugel(-w * .42 + i * .3, 1.0, .1 + .1 * (i % 2), .11, random.choice([rot, creme, mat('#d9a441', rau=.4), mat('#2f8f7f')]), 10, eltern=T)
        p = T @ P(0, 1.6, 1.4); lampe(p.x, p.z, -p.y, 60, '#ffb868', .3)
    stand(-4.6, -11.5, 4.2, rot, creme, 26); stand(-1.0, -17, 3.8, mat('#2c6fae', rau=.6), creme, 8); stand(5.0, -14.5, 4.4, mat('#2f8f7f', rau=.6), creme, -24); stand(9.6, -10.5, 4, rot, creme, -44)
    for i in range(15): haus(-42 + i * 6, -62 - (i % 3) * 3, 5.6, 5.6 + (i * 31 % 5) * .7, 4, ['#8f9ac4', '#a08aa8', '#7f93bf'][i % 3], '#dfe9fb', etagen=3, achsen=4, hell=.45, seed=i + 60, y0=Y, staerke=3.)
    katze(-2.72, .03, -1.08, .8, 0)
    # Tanne mit Lichtern
    tx, tz = 2.1, -21; tanne = mat('#1f5148', fleck=.4, skala=4)
    rund(tx, Y, tz, .25, 1, holzv, seg=10)
    for i in range(7):
        r = 2.3 * (1 - i / 7.6); y = Y + .7 + i * .82; dreh(tx, y, tz, [(r, -.12), (r * .96, 0), (r * .42, 1.1), (0, 1.2)], tanne, 15, glatt=False)
        for k in range(int(5 + 9 * (1 - i / 7))): a = TAU * k / int(5 + 9 * (1 - i / 7)) + i; kugel(tx + r * 1.0 * math.cos(a), y - .06, tz + r * 1.0 * math.sin(a), .085, mat(['#ffd48c', '#ff8a6a', '#8fd8ff'][(k + i) % 3], licht=24), 8)
        for k in range(6): a = TAU * k / 6 + i * .7; kugel(tx + r * .72 * math.cos(a), y + .32, tz + r * .72 * math.sin(a), .3 * (1 - i / 9), schnee, 8, .35)
    kugel(tx, Y + 6.95, tz, .16, mat('#fff0b0', licht=40), 10); lampe(tx, Y + 2, tz + 4, 160, '#ffc88a', 1)
    # Häuser, Kirche, Hochhaus: der nächste Ort
    for i, (x, z, w, h, c, d) in enumerate([(-15, -27, 5, 5.6, '#c98a6a', '#dfe9fb'), (-9.6, -28, 4.6, 5, '#a7b0c9', '#dfe9fb'), (-4.8, -29, 4.2, 5.8, '#d0a070', '#dfe9fb'), (8.8, -29, 4.4, 5.2, '#c57f6a', '#dfe9fb'), (13.6, -28, 4.8, 6, '#9fb3c2', '#dfe9fb'), (19, -27, 5, 5, '#cf9a72', '#dfe9fb')]): haus(x, z, w, h, 4, c, d, etagen=3, achsen=4, hell=.55, seed=i + 11, y0=Y, staerke=4.5)
    kx, kz = -7.4, -44; kiste(kx, Y, kz, 3.2, 10, 3.2, mat('#6f7fb0', fleck=.2)); dreh(kx, Y + 10, kz, [(2.5, 0), (1.4, 1.4), (0, 7.5)], mat('#7f93c8', fleck=.2), 8, glatt=False); rund(kx, Y + 7.6, kz + 1.62, .85, .06, mat('#ffe4a8', licht=5), rx=90)
    hx, hz = 4.6, -40; hm = mat('#6b7fb8', fleck=.12)
    kiste(hx, Y, hz, 3.6, 12.6, 3, hm); kiste(hx - 1.35, Y, hz + 1.55, .6, 13.3, .3, mat('#ffd890', licht=5))
    for e in range(8):
        for a in range(3): kiste(hx - .55 + a * .95, Y + 1 + e * 1.42, hz + 1.52, .66, .8, .05, mat('#ffcf7a', licht=6) if (e * 3 + a * 5) % 4 != 1 else mat('#24386e', rau=.2, fleck=0))
    kiste(hx, Y + 12.6, hz, 3.8, .25, 3.2, schnee); rohr([(hx + .6, Y + 12.8, hz), (hx + .6, Y + 15, hz)], .05, stahl)
    for x, z in ((-7.6, -13), (.9, -13.5), (8, -19)): laterne(x, z, 3.6, watt=70, y0=Y); kugel(x, Y + 3.78, z, .2, schnee, 10, .5)
    # Licht
    lampe(-12, 14, -30, .7, '#9fbcff', 4, 'SUN', (0, 0, 0)); lampe(-4.5, 3.4, 4.5, 46, '#ffae6a', 1); lampe(2.6, 2.9, 3.2, 90, '#ffc27a', .5); lampe(-6, 2.2, .8, 26, '#8fa8ff', .6); lampe(-3.6, 2.5, .6, 16, '#ffc78a', .4)
    if probe:
        rund(0, 0, 0, .95, .5, mat('#23252e', rau=.3, metall=.8)); T = M(0, .55, -.9, -75); rund(0, 0, .95, .95, .16, mat('#23252e', rau=.3, metall=.8), eltern=T); rund(0, .5, 0, .8, .1, mat('#e0a040'))
def himmelbild(h, w):
    b = verlauf(h, w, [(0, '#16337a'), (.12, '#3f68b4'), (.23, '#a3b4de'), (.3, '#ffd2b0'), (1, '#ffd2b0')]) * .95
    b = sterne(b, 50, 12, .16, .7)
    return wolken(b, 44, .13, .58, .12, '#c7d6f6', '#4e6cb0', -.05, .3, (3.4, 1), (.02, -.03), .8, .3)
if __name__ == '__main__':
    B, S = int(sys.argv[1]), int(sys.argv[2]); probe = len(sys.argv) > 3 and 'p' in sys.argv[3]
    szene(B, S, probe); a = rendern('waffelstand', S)
    entwickeln(a, 'waffelstand', licht=1.05, schein=.1, schwelle=1.6, satt=1.1, kontrast=1.05, schatten=(.0, .012, .05), hinten=himmelbild(*a.shape[:2]), links=.1)
