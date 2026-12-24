from druck import *
d = Druck('waffeleisen', '#260d10', dict(rot=('#ff8a62', '#ee4a2f', '#9c1f24', {'glanz': .965}), chrom=('#ffffff', '#cfd9ee', '#6d7ba8'), guss=('#6f7aa8', '#3f4873', '#232845'), steg=('#8f9bcb', '#56608f', '#2b3157'), gold=('#ffe48c', '#f8b437', '#bf6a1e'), tief=('#e79a33', '#d07f26', '#96490f'), rand=('#ffcf66', '#e79a2c', '#a55516'), ziffer=('#7c2513', '#6b1d10', '#46100c'), holz=('#e5a05a', '#b9693a', '#6f3527'), dampf=('#fffdf3', '#fff3d9', '#f3c9a4'), teller=('#fffdf3', '#e8ecff', '#a7b2dd')))
def scheibe3(T, r, h, m, seg=64): rund(0, 0, 0, r, h, m, seg=seg, eltern=T)
def halb(T):
    o = dreh(0, 0, 0, [(0, -.3), (.35, -.29), (.72, -.24), (.96, -.12), (1.03, 0), (1.03, .03)], d.rot, 64); o.matrix_world = T; o = dreh(0, 0, 0, [(1.03, .0), (1.07, .02), (1.06, .06), (1.0, .06), (.98, .02)], d.chrom, 64); o.matrix_world = T
    scheibe3(T @ M(0, .0, 0), .99, .03, d.guss)
    for i in range(-5, 6):
        o = i * .18; l = math.sqrt(max(0, .95 ** 2 - o * o)) * 2
        if l > .1: kiste(o, .02, 0, .05, .05, l, d.steg, eltern=T); kiste(0, .02, o, l, .053, .05, d.steg, eltern=T)
KI = M(-.05, .5, .35, 27, 0, 0); halb(KI); O = KI @ M(0, .06, -1.02) @ M(rx=-112) @ M(0, 0, 1.02) @ M(rz=180); halb(O)
for T, s in ((KI, 1), (O, -1)): kiste(0, -.06, 1.16 , .14, .07, .3, d.chrom, fase=.015, eltern=T); o = dreh(0, 0, 0, [(0, 0), (.075, .0), (.1, .1), (.095, .38), (.06, .5), (0, .52)], d.holz, 20); o.matrix_world = T @ M(0, -.03, 1.26, 90)
o = dreh(0, 0, 0, [(0, 0), (.72, 0), (.78, .04), (.74, .1), (.5, .17), (.16, .22), (.14, .5)], d.rot, 48); rund(-.05, .04, .1, .79, .035, d.chrom, seg=48); o.matrix_world = M(-.05, 0, .1)
# Die fertige Waffel
def waffel(T, r, zahl, q=11, dick=.15):
    scheibe3(T, r, dick * .55, d.tief); w = 2 * r / q
    for i in range(q):
        o = -r + w * (i + .5); l = math.sqrt(max(0, (r - .05) ** 2 - o * o)) * 2
        kiste(o, .02, 0, w * .36, dick * .85, l, d.gold, eltern=T); kiste(0, .02, o, l, dick * .85 + .004, w * .36, d.gold, eltern=T)
    v = []; o = dreh(0, 0, 0, [(r * .97, .0), (r * 1.03, .02), (r * 1.03, dick * .8), (r * .96, dick), (r * .92, dick * .8)], d.rand, 72); o.matrix_world = T
    o = dreh(0, 0, 0, [(.0, dick * 1.12), (.55 * r, dick * 1.12), (.6 * r, dick * .8), (.6 * r, 0)], d.gold, 56); o.matrix_world = T @ Matrix.Diagonal((1, 1, 1, 1))
    o = schrift(zahl, 0, 0, 0, r * .92, d.ziffer, font='titel', dick=.03); o.matrix_world = T @ M(0, dick * 1.12 + .02, .0)
waffel(M(.38, 1.5, .62, 72, 0, 0) @ M(ry=14), .74, '6', 9)
# Dampf als gezeichnete Schnörkel
def schnoerkel(x, y, z, h, s, r):
    p = [(x + s * .16 * math.sin(t * 5.2) * (.5 + t), y + t * h, z) for t in [i / 26 for i in range(27)]]; X, Y, _ = p[-1]; R = .24
    p += [(X - s * R * (1 - math.cos(a)) * (1 - a / 9), Y + R * math.sin(a) * (1 - a / 9), z) for a in [i / 22 * 5.2 for i in range(1, 23)]]; rohr(p, r, d.dampf, 14, r * .45)

d.kamera((-1.3, 2.75, 5.4), (.1, 1.12, .0), 11, 36); d.sonne((-.6, .9, .7))
def hinten(xx, yy, s):
    b = np.broadcast_to(rgb('#a92027'), (*xx.shape, 3)).copy(); b[strahlen(xx, yy, .5, 1.0, 18, .1)] = rgb('#c22c2a'); P = s.punkte(12, 45); r = np.hypot(xx - .5, yy - 1.0); b[(.62 - r) / .34 > P] = rgb('#ff8f3f'); m = r < .36; b[m] = rgb('#ffbe55')
    # Dampf: weiche Wolkenformen mit Tintenrand, steigen links und rechts auf
    w = np.zeros(xx.shape, bool)
    for x, y, k in ((.1, 1.02, .075), (.045, .95, .06), (.13, .93, .07), (.07, .87, .058), (.15, .84, .05), (.09, .79, .046), (.14, .75, .034), (.1, .71, .027), (.93, 1.0, .08), (.99, .92, .07), (.9, .9, .062), (.96, .83, .058), (.89, .8, .042), (.94, .75, .04), (.9, .7, .026)): w |= scheibe(xx, yy, x, y, k)
    b[nd.distance_transform_edt(~w) < 7] = s.tinte; b[w] = rgb('#fff6e2'); sch = np.roll(~w, (-26, 22), (0, 1)) & w; b[sch] = rgb('#f3b98a'); return b
def vorn(b, xx, yy, s): return streifen(titel(b, 'Das', 'Waffeleisen', '#fffdf3', '#3f4873', '#260d10', '#ffd257'), 3, 'function', 'Funktionen', '#260d10', '#fff3d9', ('#ffd257', '#f8b437', '#ee4a2f'), .82)
if __name__ == '__main__': d.drucken(hinten, vorn)
