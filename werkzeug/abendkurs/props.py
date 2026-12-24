from bau import *
import bau
def haus(x, z, w, h, d, wand, dach='#7d3b34', ry=0, etagen=3, achsen=4, hell=.45, giebel=True, licht='#ffc46e', dunkel='#1b2340', seed=0, rahmen=None, laden=None, staerke=5., sims=True, fensterart='hoch', y0=0):
    r = random.Random(seed); T = M(x, y0, z, 0, ry, 0); W = mat(wand, fleck=.2, skala=1.4); D = mat(dach, fleck=.3, skala=3.); R = mat(rahmen or '#efe3cd', fleck=.08)
    kiste(0, 0, 0, w, h, d, W, eltern=T)
    if giebel:
        g = d * .62; v = [(-w / 2 * 1.05, h, d / 2 * 1.12), (w / 2 * 1.05, h, d / 2 * 1.12), (w / 2 * 1.05, h + g, 0), (-w / 2 * 1.05, h + g, 0), (-w / 2 * 1.05, h, -d / 2 * 1.12), (w / 2 * 1.05, h, -d / 2 * 1.12)]
        o = netz(v, [(0, 1, 2, 3), (4, 3, 2, 5), (0, 3, 4), (1, 5, 2)], D); o.matrix_world = T
        for k in range(r.randint(1, 2)): kiste(w * r.uniform(-.35, .35), h + g * .5, -d * .1, w * .07, g * .7, w * .07, mat('#6b3a35', fleck=.25), eltern=T)
        if r.random() < .6 and w > 1:
            xx = r.uniform(-.2, .2) * w; kiste(xx, h + g * .15, d * .3, w * .18, g * .45, d * .3, W, eltern=T); kiste(xx, h + g * .24, d * .455, w * .1, g * .26, .02, mat(licht, licht=staerke) if r.random() < .6 else mat(dunkel, rau=.2, fleck=0), eltern=T)
    else: kiste(0, h, 0, w * 1.03, h * .025, d * 1.03, R, eltern=T)
    eh, aw = h / (etagen + .25), w / achsen
    for e in range(etagen):
        yy = eh * (e + .42)
        if sims and e: kiste(0, eh * e + eh * .13, d / 2 + .01, w * 1.01, eh * .04, .03, R, eltern=T)
        for a in range(achsen):
            xx = -w / 2 + aw * (a + .5); fw, fh = aw * (.44 if fensterart == 'hoch' else .7), eh * .52
            an = r.random() < hell; k = r.choice([.55, .8, 1, 1.25])
            kiste(xx, yy, d / 2 + .004, fw * 1.22, fh * 1.14, .02, R, eltern=T)
            kiste(xx, yy + fh * .06, d / 2 + .012, fw, fh, .02, mat(licht, licht=round(staerke * k, 2)) if an else mat(dunkel, rau=.15, fleck=0, spec=.8), eltern=T)
            kiste(xx, yy + fh * .06, d / 2 + .024, fw * .08, fh, .012, R, eltern=T); kiste(xx, yy + fh * .6, d / 2 + .024, fw, fh * .05, .012, R, eltern=T)
            if laden and r.random() < .85:
                L = mat(laden, fleck=.15)
                for s in (-1, 1): kiste(xx + s * fw * .92, yy + fh * .04, d / 2 + .016, fw * .5, fh * 1.04, .02, L, eltern=T)
    return T
def baum(x, z, h, farbe='#26453f', seed=0, stamm='#3a2a2a', y0=0, n=9):
    r = random.Random(seed); rund(x, y0, z, h * .035, h * .5, mat(stamm), r2=h * .02, seg=8); m = mat(farbe, fleck=.45, skala=5)
    for i in range(n):
        a = TAU * i / n + r.random(); q = h * .2 * r.uniform(.3, 1); kugel(x + q * math.cos(a), y0 + h * (.5 + .38 * r.random()), z + q * math.sin(a) * .8, h * r.uniform(.13, .22), m, 12, .85)
def laterne(x, z, h, farbe='#ffcf87', watt=30, m=None, y0=0, kraft=22):
    m = m or mat('#1e2333', rau=.4, metall=.5); rund(x, y0, z, h * .016, h * .9, m, r2=h * .01, seg=8); rund(x, y0, z, h * .03, h * .12, m, r2=h * .017, seg=10)
    rund(x, y0 + h * .9, z, h * .028, h * .085, mat(farbe, licht=kraft), r2=h * .045, seg=8); rund(x, y0 + h * .985, z, h * .055, h * .035, m, r2=h * .008, seg=8)
    if watt: lampe(x, y0 + h * .86, z, watt, farbe, h * .03)
def glas(x, y, z, r, h, inhalt, deckel='#c79a4a', eltern=None):
    rund(x, y, z, r, h * .8, mat(inhalt, rau=.12, fleck=.3, skala=9, spec=.9), seg=14, eltern=eltern); rund(x, y + h * .8, z, r * .7, h * .07, mat('#d9e4e0', rau=.1, fleck=0), seg=12, eltern=eltern); rund(x, y + h * .86, z, r * .82, h * .14, mat(deckel, rau=.35, metall=.7, fleck=0), r2=r * .5, seg=12, eltern=eltern)
    kiste(x, y + h * .22, z + r * .985, r * 1.1, h * .3, .008, mat('#f1e4c4', fleck=.05), eltern=eltern)
def katze(x, y, z, s=1., ry=0, farbe='#17131f', schwanz=1):
    """Dieselbe Katze auf jedem Band, von hinten gesehen."""
    K = mat(farbe, rau=.8, fleck=.1); T = M(x, y, z, 0, ry, 0, s, s, s)
    def an(o): o.matrix_world = T; return o
    an(dreh(0, 0, 0, [(0, 0), (.2, .0), (.215, .1), (.17, .27), (.11, .4), (.0, .46)], K, 18, 1, .85)); kugel(-.02, .5, .02, .115, K, 14, .92, eltern=T)
    for t in (-1, 1): an(netz([(-.02 + t * .1, .54, .03), (-.02 + t * .03, .6, .04), (-.02 + t * .085, .7, .02), (-.02 + t * .06, .56, -.03)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)], K))
    q = [(.16, .04, .1), (.34, .03, .16), (.42, -.12, .3), (.4, -.3, .34)] if schwanz == 1 else [(.14, .04, .08), (.34, .03, .14), (.46, .05, .05), (.5, .1, -.06)]
    an(rohr(q, .03, K, 8, .016))
def pflaster(farbe, fuge, skala=3., rau=(.1, .55), hub=.35, streck=(1, 1, 1), flecken=.5, spec=.6):
    """Steine mit Fugen; nasse Stellen spiegeln, trockene nicht."""
    m = bpy.data.materials.new('Pf'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new
    out = N('ShaderNodeOutputMaterial'); b = N('ShaderNodeBsdfPrincipled'); ge = N('ShaderNodeNewGeometry'); mp = N('ShaderNodeMapping'); mp.inputs['Scale'].default_value = streck; L(ge.outputs['Position'], mp.inputs[0])
    v = N('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = skala; L(mp.outputs[0], v.inputs['Vector'])
    c = N('ShaderNodeTexVoronoi'); c.inputs['Scale'].default_value = skala; L(mp.outputs[0], c.inputs['Vector'])
    r = N('ShaderNodeMapRange'); r.inputs[1].default_value = .015; r.inputs[2].default_value = .12; L(v.outputs['Distance'], r.inputs[0])
    f = lin(farbe); hell = N('ShaderNodeMix'); hell.data_type = 'RGBA'; hell.inputs[6].default_value = (*[k * .55 for k in f], 1); hell.inputs[7].default_value = (*[min(1, k * 1.5) for k in f], 1)
    se = N('ShaderNodeSeparateColor'); L(c.outputs['Color'], se.inputs[0]); L(se.outputs[0], hell.inputs[0])
    mi = N('ShaderNodeMix'); mi.data_type = 'RGBA'; mi.inputs[6].default_value = (*lin(fuge), 1); L(r.outputs[0], mi.inputs[0]); L(hell.outputs[2], mi.inputs[7]); L(mi.outputs[2], b.inputs['Base Color'])
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = flecken; n.inputs['Detail'].default_value = 4; L(ge.outputs['Position'], n.inputs['Vector'])
    q = N('ShaderNodeMapRange'); q.inputs[1].default_value = .42; q.inputs[2].default_value = .6; q.inputs[3].default_value = rau[0]; q.inputs[4].default_value = rau[1]; L(n.outputs[0], q.inputs[0]); L(q.outputs[0], b.inputs['Roughness'])
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = hub; bu.inputs['Distance'].default_value = .03; L(r.outputs[0], bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
    b.inputs['Specular IOR Level'].default_value = spec; bau._dunst(nt, b, out); return m
