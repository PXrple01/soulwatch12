from druck import *
d = Druck('schublade', '#08201f', dict(petrol=('#2f9e93', '#177a75', '#0b474a'), front=('#38b3a5', '#1b8a82', '#0c5052'), holz=('#ffd98a', '#f5ab42', '#b4602b'), innen=('#ffe9a8', '#ffc85c', '#c97a2c'), messing=('#fff3c4', '#f6c851', '#a9692a', {'glanz': .93}), karte=('#fffaec', '#fff0cf', '#dcb98f'), ziffer=('#e5432b', '#e5432b', '#e5432b', {'flach': 1, 'ohne': 1}), schwarz=('#10201f', '#10201f', '#10201f', {'flach': 1, 'ohne': 1}), strahl=('#ffcf5a', '#ffcf5a', '#ffcf5a', {'flach': 1, 'ohne': 1})))
CW, CH = 1.0, .64
def fach(x, y, z, front, zug=0):
    kiste(x, y - .27, z, .9, .54, .07, front, fase=.025)
    kiste(x, y - .1, z + .045, .46, .2, .02, d.messing, fase=.008); kiste(x, y - .075, z + .056, .4, .15, .012, d.karte); rund(x, y - .24, z + .05, .055, .07, d.messing, rx=90, seg=20)
for r in range(-10, 8):
    for c in range(-6, 6):
        x, y = c * CW, r * CH
        if (c, r) != (0, 0): fach(x, y, 0, d.front)
        kiste(x + CW / 2, y - CH / 2, -.05, .06, CH, .1, d.petrol); kiste(x, y - CH / 2 - .02, -.05, CW, .05, .1, d.petrol)
        if (c, r) != (0, 0): kiste(x, y - CH / 2, -.12, CW, CH, .1, d.schwarz)
# Die Schublade, weit herausgezogen
Z = 2.05
for s in (-1, 1): kiste(s * .41, -.26, Z / 2 - .1, .05, .46, Z + .1, d.holz)
kiste(0, -.27, Z / 2 - .1, .82, .04, Z + .1, d.innen); kiste(0, -.28, Z, .94, .58, .09, d.holz, fase=.03)
kiste(0, -.14, Z + .055, .66, .31, .03, d.messing, fase=.012); kiste(0, -.11, Z + .075, .58, .25, .02, d.karte); schrift('folge', 0, .025, Z + .09, .165, d.schwarz, font='mono', dick=.004)
rund(0, -.29, Z + .1, .05, .1, d.messing, rx=90, seg=24)
# neue Karte steigt heraus, alte fliegt davon
def karte(t, T, g=.62):
    kiste(0, -.42, 0, .62, .84, .03, d.karte, fase=.02, eltern=T); o = schrift(t, 0, 0, 0, g, d.ziffer, font='titel', dick=.004); o.matrix_world = T @ M(0, .0, .022) @ Matrix.Rotation(rad(90), 4, 'X')
karte('7', M(.02, .55, 1.25, -14, 6, 7)); karte('3', M(1.32, .62, 1.75, -30, -28, -38), .6)
for i, (a, b) in enumerate(((-.95, -.62), (-.4, -.12), (.12, .42), (.66, 1.02))):
    o = netz([(-.36 + i * .2, -.2, .12), (-.24 + i * .2, -.2, .12), (b * 2.9, 3.4, .12), (a * 2.9, 3.4, .12)], [(0, 1, 2, 3)], d.strahl); o.visible_shadow = False
d.kamera((1.35, 2.15, 4.35), (.1, .3, .75), 13, 40); d.sonne((-.55, .95, .85))
def hinten(xx, yy, s): return np.broadcast_to(rgb('#0b474a'), (*xx.shape, 3)).copy()
def vorn(b, xx, yy, s):
    ob = s.maske & False; return streifen(titel(b, 'Die', 'Schublade', '#fff6dc', '#e5432b', '#08201f', '#ffc64f'), 0, 'let', 'Variablen', '#08201f', '#fff6dc', ('#ffc64f', '#f5862f', '#e5432b'))
if __name__ == '__main__': d.drucken(hinten, vorn)
