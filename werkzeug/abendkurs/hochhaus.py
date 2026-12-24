from props import *
BUEHNE = dict(eye=(-2.35, 1.45, 7.0), yaw=0, pitch=0, t=.215, b=-.25, cx=.03)
def szene(breite, proben, probe=False):
    neu(6); setze_dunst('#f7c98a', 16, 90, .8, .72)
    himmel('#1f6f86', '#8fd0b8', '#ffd98a', .8); kamera(**BUEHNE, breite=breite)
    asphalt = mat('#4a5568', rau=.55, fleck=.3, skala=1.6); geh = mat('#a99f9a', rau=.8, fleck=.2, skala=3); strich = mat('#efe8d8', rau=.8, fleck=.1); metall = mat('#26323f', rau=.4, metall=.5, fleck=.1)
    kiste(0, -.05, -40, 160, .05, 110, asphalt)
    kiste(.9, 0, -.6, 5.4, .035, 4.4, geh); kiste(6.5, 0, -.6, 5, .035, 4.4, geh); kiste(-7.2, 0, -6, 4.2, .035, 40, geh); kiste(2.9, 0, -17.5, 5.6, .035, 24, geh)
    for i in range(7): kiste(-4.75 + i * .27, .001, .25, .15, .004, .95, strich)
    for i in range(22): kiste(-2.55, .001, -4 - i * 1.5, .045, .004, .6, strich)
    for x in (-3.3, -3.02, -2.05, -1.77): kiste(x, .002, -26, .03, .008, 58, mat('#d9dfe6', rau=.2, metall=1, fleck=0))
    # links: dunkle Brandmauer mit verblasster Schrift und wenigen Fenstern
    mauer = mat('#46586b', rau=.95, fleck=.4, skala=1.1); kiste(-6.72, 0, 1.1, 3.36, 4.4, 3.4, mauer)
    kiste(-6.72, 4.4, 1.1, 3.5, .08, 3.5, mat('#4a5768'))
    for (x, y) in ((-7.7, 2.6), (-7.0, 1.55), (-7.9, .8)): kiste(x, y, 2.81, .3, .42, .03, mat('#ffc873', licht=4.5)); kiste(x, y - .04, 2.83, .36, .035, .05, mat('#8995a5')); kiste(x, y, 2.835, .022, .42, .012, metall)
    for y in (.5, 1.4, 2.3, 3.2): kiste(-5.03, y, 1.9, .03, .42, .3, mat('#ffcf82', licht=3.2) if y in (1.4, 3.2) else mat('#16202c', rau=.2, fleck=0)); kiste(-5.03, y, .7, .03, .42, .3, mat('#16202c', rau=.2, fleck=0) if y != 2.3 else mat('#ffcf82', licht=3.2))
    rohr([(-5.0, 0, 2.6), (-5.0, 4.4, 2.6)], .035, metall, 8)
    # Straßenschlucht
    T = [('#d99a6c', '#7a3f3a'), ('#c9b48a', '#5d4a56'), ('#c97f6a', '#6d3a3e'), ('#9fb6a6', '#5d4a56'), ('#e0b27a', '#7a3f3a'), ('#b98aa0', '#5a3d55'), ('#d8a07a', '#6d3a3e')]
    z = -2.6
    for i in range(8):
        w = [2.5, 2.2, 2.7, 2.3, 2.6, 2.2, 2.5, 2.4][i]; c, d = T[i % 7]; haus(-6.6, z - w / 2, w, [2.6, 2.9, 2.45, 2.75, 2.5, 2.9, 2.6, 2.7][i], 2.2, c, d, ry=90, etagen=4, achsen=4, hell=.38, seed=20 + i, laden='#3f6f6a' if i % 3 == 0 else None, staerke=4); z -= w + .02
    z = -6.4
    for i in range(7):
        w = [2.6, 2.3, 2.5, 2.2, 2.7, 2.4, 2.3][i]; c, d = T[(i + 3) % 7]; haus(1.15, z - w / 2, w, [2.3, 2.6, 2.2, 2.8, 2.5, 2.4, 2.7][i], 2.2, c, d, ry=-90, etagen=4 if i else 3, achsen=4, hell=.45, seed=40 + i, laden='#8a4a3f' if i % 3 == 1 else None, staerke=4); z -= w + .02
    # Eckhaus rechts hinten: die Apotheke, der erste Ort
    haus(1.75, -5.2, 2.7, 2.0, 1.9, '#e6c79a', '#6d3a3e', etagen=3, achsen=5, hell=.5, seed=77, laden='#2f6f5f', staerke=4.5)
    kiste(1.75, 0, -4.22, 2.6, .56, .05, mat('#1f5a50', rau=.4)); 
    for i in range(4): kiste(.78 + i * .65, .07, -4.18, .52, .38, .03, mat('#ffd48a', licht=7))
    kiste(1.75, .56, -4.14, 2.5, .17, .06, mat('#173f3a', rau=.5)); schrift('APOTHEKE', 1.75, .645, -4.09, .13, mat('#ffe9b0', licht=8), dick=.005)
    for a in (0, 90): kiste(3.0, .98, -4.05, .09 if a else .3, .3 if a else .09, .06, mat('#ff5a4a', licht=9)) if a == 0 else kiste(3.0, .875, -4.05, .09, .3, .06, mat('#ff5a4a', licht=9))
    # rechts und hinter dem Platz
    for i, (x, zz, w, h, c, d) in enumerate([(5.6, -7.5, 3.2, 2.1, '#c98f74', '#5d3a44'), (8.9, -6.6, 3.0, 2.5, '#a9b89a', '#5d3a44'), (6.6, -15, 5, 3.0, '#d6a97e', '#6d3a3e'), (12, -14, 5, 3.4, '#b98f86', '#5a3d55')]): haus(x, zz, w, h, 2.2, c, d, etagen=3, achsen=4, hell=.42, seed=60 + i, staerke=4)
    for i in range(18): x = -34 + i * 4.3; haus(x, -58 - (i % 3) * 5, 4, 3.4 + (i * 29 % 7) * .4, 3, '#d3a982', '#b98a7a', etagen=4, achsen=4, hell=.25, seed=90 + i, staerke=2.4)
    # Kirchturm / Bahnhofsturm in der Achse
    tx, tz = -2.2, -46; kiste(tx, 0, tz, 1.9, 7.2, 1.9, mat('#c98a72', fleck=.2)); dreh(tx, 7.2, tz, [(1.5, 0), (1.35, .25), (.06, 3.2), (0, 3.4)], mat('#5f9a92', fleck=.2), 4, glatt=False); rund(tx, 5.7, tz + .97, .62, .06, mat('#fff2cc', licht=3), rx=90)
    # Bäume, Laternen, Bahn, Leitungen
    for i, (x, zz, h) in enumerate([(-.55, -3.2, 1.0), (2.75, -2.7, 1.1), (-5.35, -3.5, .95), (-5.35, -6.4, 1.0), (-5.35, -9.6, .95), (-.05, -8.6, .9), (-.05, -12.4, .95), (3.9, .1, 1.15)]): baum(x, zz, h, ['#3f7a54', '#5d8a4c', '#2f6a58'][i % 3], seed=i)
    for x, zz in ((-5.0, -1.9), (-5.0, -7.9), (-.35, -5.4), (-.35, -10.8), (-5.0, -14), (-.35, -16.8), (1.95, 1.05)): laterne(x, zz, 1.0, watt=9)
    bz = -9.8; bahn = mat('#d8a02c', rau=.35, fleck=.06); kiste(-1.9, .07, bz, .52, .3, 2.5, bahn, fase=.04); kiste(-1.9, .37, bz, .52, .2, 2.5, mat('#ffe2a0', licht=4.5), fase=.02); kiste(-1.9, .56, bz, .5, .06, 2.4, creme := mat('#efe4c8', rau=.5), fase=.02)
    for i in range(6): kiste(-1.9, .36, bz - 1.05 + i * .42, .535, .22, .04, bahn)
    kugel(-2.05, .16, bz + 1.27, .035, mat('#fff4d0', licht=60), 8); kugel(-1.75, .16, bz + 1.27, .035, mat('#fff4d0', licht=60), 8)
    for z0 in (-3, -8, -13, -19, -26): rohr(haengt((-5.5, 1.75, z0), (.1, 1.7, z0), .09, 10), .007, metall, 4)
    for x in (-3.16, -1.91): rohr([(x, 1.55, 3), (x, 1.55, -40)], .007, metall, 4)
    katze(-1.12, .035, .35, .34, -20, schwanz=2)
    # Licht: Sonne steht tief in der Straße
    lampe(-5.4, 2.6, 5.2, 9, '#8fc4e0', .6)
    lampe(-9, 5.5, -30, 2.6, '#ffc07a', 2, 'SUN', (0, 0, 0)); lampe(-6, 12, 14, .55, '#7fc4d8', 6, 'SUN', (0, 0, 0)); lampe(3.4, 2.6, 4.2, 26, '#ffd49a', .8)
    if probe: kiste(0, .035, 0, 1.35, 2.35, 1.0, mat('#d85f4a')); kiste(0, 2.4, 0, 1.5, .1, 1.1, strich)
def himmelbild(h, w):
    b = verlauf(h, w, [(0, '#1c6a8c'), (.14, '#3f9fa6'), (.28, '#9fd6b4'), (.4, '#ffe39a'), (.47, '#ffc074'), (1, '#ffc074')]) * 1.05
    b = sterne(b, 26, 15, .12, .5)
    b = wolken(b, 57, .2, .6, .12, '#ffd9a0', '#4f93a0', -.05, .42, (2.6, 1), (.0, .03), .9, .32)
    return wolken(b, 63, .1, .54, .1, '#fff0c0', '#d98f6a', .2, .5, (4.4, 1), (.0, .02), .85, .4)
if __name__ == '__main__':
    B, S = int(sys.argv[1]), int(sys.argv[2]); probe = len(sys.argv) > 3 and 'p' in sys.argv[3]
    szene(B, S, probe); a = rendern('hochhaus', S)
    entwickeln(a, 'hochhaus', licht=1.0, schein=.09, schwelle=1.6, satt=1.1, kontrast=1.05, schatten=(.0, .03, .05), hinten=himmelbild(*a.shape[:2]), links=.12)
