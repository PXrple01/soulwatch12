from druck import *
d = Druck('aufzug', '#06201c', dict(wand=('#ff9f80', '#f56a4b', '#a63240'), band=('#fffbe6', '#ffe9ba', '#d3a47c'), hell=('#ffe27a', '#ffe27a', '#ffe27a', {'flach': 1}), dunkel=('#1f6b62', '#16514d', '#0b3233'), schacht=('#15484a', '#0f3639', '#092628'), kabine=('#fffdf0', '#fffdf0', '#fffdf0', {'flach': 1}), blau=('#5f7dff', '#2740dd', '#141f86'), weiss=('#ffffff', '#ffffff', '#ffffff', {'flach': 1, 'ohne': 1}), schwarz=('#2a1230', '#2a1230', '#2a1230', {'flach': 1, 'ohne': 1}), chrom=('#ffffff', '#c6e6df', '#5f9b92'), rolle=('#d8f5e6', '#a5d9c4', '#5b9c8b'), stein=('#8fb7a7', '#5d8a7d', '#355b55'), stadt=('#1c7a69', '#1c7a69', '#1c7a69', {'flach': 1, 'ohne': 1}), stadtlicht=('#ffe27a', '#ffe27a', '#ffe27a', {'flach': 1, 'ohne': 1})))
BR, TI, H1 = 2.5, 1.9, 1.0; F = TI / 2
wohnt = ['5', '8', '3', '9', '7']
for e in range(5):
    y = .12 + e * H1; kiste(0, y, 0, BR, H1, TI, d.wand); kiste(0, y + H1 - .09, 0, BR + .12, .09, TI + .12, d.band)
    # Fenster mit Bewohner, Schild mit Nummer
    kiste(-.16, y + .14, F + .01, 1.06, .7, .05, d.band); kiste(-.16, y + .19, F + .03, .96, .6, .03, d.hell); o = schrift(wohnt[e], -.16, y + .49, F + .062, .46, d.schwarz, font='titel', dick=.002)
    if e in (1, 3): kiste(-.16, y + (.42 if e == 1 else .5), F + .07, .98, .39 if e == 1 else .31, .03, d.rolle); [kiste(-.16, y + (.42 if e == 1 else .5) + q * .078, F + .088, .98, .02, .01, d.chrom) for q in range(5 if e == 1 else 4)]
    kiste(-.98, y + .3, F + .02, .34, .36, .05, d.blau, fase=.02); schrift(str(e), -.98, y + .485, F + .052, .25, d.weiss, font='titel', dick=.002)
    kiste(.86, y, F + .01, .56, H1, .02, d.schacht); [kiste(x, y, F + .04, .045, H1, .07, d.chrom) for x in (.57, 1.15)]; kiste(.86, y + H1 - .1, F + .03, .6, .05, .04, d.chrom)
    for z in (-.55, .05, .6): kiste(-BR / 2 - .01, y + .2, z, .05, .56, .36, d.band); kiste(-BR / 2 - .03, y + .25, z, .04, .46, .27, d.hell if (e * 2 + int(z * 9)) % 3 else d.dunkel)
kiste(.86, .12 + 2.05, F + .06, .5, .84, .06, d.kabine, fase=.02); schrift('3', .86, .12 + 2.47, F + .1, .5, d.schwarz, font='titel', dick=.002); kiste(.86, .12 + 2.9, F + .05, .025, 2.1, .02, d.chrom)
Y = .12 + 5 * H1; kiste(0, Y, 0, BR + .24, .14, TI + .24, d.band); kiste(.5, Y + .14, -.3, .9, .5, .8, d.wand); kiste(.5, Y + .64, -.3, 1.0, .07, .9, d.band); rund(-.7, Y + .1, -.2, .02, 1.2, d.chrom, seg=8); kiste(-.7, Y + 1.0, -.2, .5, .03, .03, d.chrom); kiste(-.7, Y + .8, -.2, .34, .03, .03, d.chrom)
kiste(0, 0, 0, BR + .3, .12, TI + .4, d.stein); kiste(0, -.1, 0, 60, .1, 60, d.stein)
random.seed(9)
for i in range(16):
    a = -2.2 + i * .28; x, z = 26 * math.sin(a), -26 * math.cos(a) * .8 - 4; h = random.uniform(5, 13); kiste(x, 0, z, 5, h, 4, d.stadt, ry=-math.degrees(a))
    T = M(x, 0, z, 0, -math.degrees(a))
    for u in range(3):
        for w in range(int(h / 1.7)):
            if random.random() < .4: kiste(-1.5 + u * 1.5, .9 + w * 1.7, 2.1, .7, .9, .05, d.stadtlicht, eltern=T)
d.kamera((-2.25, .42, 4.75), (.0, 2.95, 0), 12, 54.5); d.sonne((-.65, .75, .95))
def hinten(xx, yy, s):
    b = np.broadcast_to(rgb('#0e5a50'), (*xx.shape, 3)).copy(); P = s.punkte(12, 45); q = yy - (xx - .5) * .2; b[(q - .35) / .55 > P] = rgb('#2f9d86'); b[(q - .85) / .5 > P] = rgb('#a9ead0'); m = scheibe(xx, yy, .74, .66, .2); b[m] = rgb('#ffe9a0')
    for cx, cy, r in ((.9, .82, 1.), (.1, .72, .8), (.62, 1.02, .7)):
        w = np.zeros(xx.shape, bool)
        for dx, dy, k in ((0, 0, .075), (.09, .012, .055), (-.09, .014, .058), (.17, .03, .034), (-.16, .03, .036), (.04, -.035, .05)): w |= scheibe(xx, yy, cx + dx * r, cy + dy * r, k * r)
        w &= yy < cy + .045 * r; b[w] = rgb('#f2fff4'); b[w & (yy > cy + .012 * r) & (((yy - cy) / (.06 * r)) > P)] = rgb('#8fd6bd')
    return b
def vorn(b, xx, yy, s): return streifen(titel(b, 'Der', 'Aufzug', '#fffbe6', '#f56a4b', '#06201c', '#ffe27a', 1190), 4, '[ ]', 'Listen', '#06201c', '#fffbe6', ('#ffe27a', '#f56a4b', '#8fe3c0'))
if __name__ == '__main__': d.drucken(hinten, vorn)
