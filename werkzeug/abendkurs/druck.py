# Siebdruck-Werkstatt: Blender liefert Fläche, Licht und Kanten, numpy macht daraus einen Druck
# mit wenigen Farben, harten Schatten, Rasterpunkten (nur im Schatten) und einer Tintenlinie.
from bau import *
import bau
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
B, HO = 1440, 2520            # doppelt so groß wie der fertige Druck (720 × 1260)
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)

class Druck:
    def __init__(s, name, tinte, toene):
        s.name, s.tinte = name, rgb(tinte); s.toene = toene; s.nr = {k: i + 1 for i, k in enumerate(toene)}; s.m = {}
        neu(3); sc = bpy.context.scene; sc.render.threads_mode = 'FIXED'; sc.render.threads = 2
        for k, i in s.nr.items():
            m = bpy.data.materials.new(k); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
            e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (i / 64, 0, 0, 1); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); s.m[k] = m
    def __getattr__(s, k):
        if k in s.__dict__.get('m', {}): return s.m[k]
        raise AttributeError(k)
    def kamera(s, eye, ziel, roll=0, winkel=45):
        c = bpy.data.cameras.new('K'); c.sensor_fit = 'HORIZONTAL'; c.angle = rad(winkel); c.clip_start = .02; c.clip_end = 500; o = bpy.data.objects.new('K', c); bpy.context.collection.objects.link(o)
        a, b = P(*eye), P(*ziel); q = (b - a).to_track_quat('-Z', 'Y'); o.matrix_world = Matrix.Translation(a) @ q.to_matrix().to_4x4() @ Matrix.Rotation(rad(roll), 4, 'Z'); bpy.context.scene.camera = o; s.kam = o
        r = bpy.context.scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = B, HO, 100
    def sonne(s, richtung):
        l = bpy.data.lights.new('S', 'SUN'); l.angle = 0; l.energy = math.pi; o = bpy.data.objects.new('S', l); bpy.context.collection.objects.link(o)
        s.licht = P(*richtung).normalized(); o.matrix_world = s.licht.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    def _lauf(s, was, ueber):
        sc = bpy.context.scene; sc.view_layers[0].material_override = ueber; c = sc.cycles; c.samples = 1; c.use_adaptive_sampling = False; c.use_denoising = False
        c.pixel_filter_type = 'BOX'; c.filter_width = .01; c.max_bounces = 0; sc.render.film_transparent = True; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'
        pf = os.path.join(HIER, f'druck_{s.name}_{was}.exr'); sc.render.filepath = pf; bpy.ops.render.render(write_still=True); a = laden(pf); os.remove(pf); return np.nan_to_num(a)
    def _stoff(s, art):
        m = bpy.data.materials.new(art); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes.new, nt.links.new; o = N('ShaderNodeOutputMaterial')
        if art == 'licht': d = N('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (1, 1, 1, 1); L(d.outputs[0], o.inputs[0]); return m
        g = N('ShaderNodeNewGeometry'); v = N('ShaderNodeVectorTransform'); v.vector_type = 'NORMAL'; v.convert_from = 'WORLD'; v.convert_to = 'CAMERA'; L(g.outputs['Normal'], v.inputs[0]); x = N('ShaderNodeSeparateXYZ'); L(v.outputs[0], x.inputs[0])
        k = N('ShaderNodeCombineColor'); q = N('ShaderNodeCameraData'); e = N('ShaderNodeEmission')
        for i in (0, 1): a = N('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = .5; a.inputs[2].default_value = .5; L(x.outputs[i], a.inputs[0]); L(a.outputs[0], k.inputs[i])
        a = N('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = .05; L(q.outputs['View Distance'], a.inputs[0]); L(a.outputs[0], k.inputs[2]); L(k.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0]); return m
    def drucken(s, hinten, vorn=None, linie=(3.6, 1.7), grund=.16, schwellen=(.76, .4), raster=(9.5, 28), knick=.2):
        """hinten(xx, yy, s) malt den Grund (Titel inklusive), vorn(bild, xx, yy, s) kommt über das Motiv."""
        f = s._lauf('f', None); l = s._lauf('l', s._stoff('licht'))[..., 0]; n = s._lauf('n', s._stoff('kante'))
        ids = np.rint(f[..., 0] * 64).astype(int) * (f[..., 3] > .5); nx, ny, t = n[..., 0] * 2 - 1, n[..., 1] * 2 - 1, n[..., 2] * 20; nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1)); da = ids > 0
        yy, xx = np.mgrid[0:HO, 0:B].astype(np.float32); s.xx, s.yy = xx / B, yy / B
        up = s.kam.matrix_world.to_3x3().inverted() @ Vector((0, 0, 1)); li = s.kam.matrix_world.to_3x3().inverted() @ s.licht; ha = (li + Vector((0, 0, 1))).normalized()
        L = np.clip(l, 0, 1) * (1 - grund) + grund * ((nx * up.x + ny * up.y + nz * up.z) * .5 + .5); gl = np.clip(nx * ha.x + ny * ha.y + nz * ha.z, 0, 1)
        P1 = s.punkte(raster[0], raster[1]); s1, s2 = schwellen
        bild = hinten(s.xx, s.yy, s).astype(np.float32); s.maske = da
        for k, i in s.nr.items():
            m = ids == i
            if not m.any(): continue
            to = s.toene[k]; h, g, d = (rgb(c) for c in to[:3]); o = to[3] if len(to) > 3 else {}
            if o.get('flach'): bild[m] = g; continue
            q = (L - s2 + .15) / .3; ton = np.where((L > s1)[..., None], h, np.where((q > P1)[..., None], g, d))
            if o.get('glanz'): ton = np.where((gl > o['glanz'])[..., None] & (l > .05)[..., None], rgb(o.get('weiss', '#ffffff')), ton)
            bild[m] = ton[m]
        # Tintenlinie: außen kräftig, innen fein
        aussen = np.zeros_like(da); innen = np.zeros_like(da)
        for ax in (0, 1):
            a = lambda q: np.roll(q, -1, ax); w = ids != a(ids); aussen |= da != a(da); sp = np.abs(t - a(t)); st = np.abs(np.roll(t, 1, ax) - 2 * t + a(t)); tief = (st > .045 * np.maximum(t, .5)) & (sp > .045 * t) & da & a(da); aussen |= tief & (sp > .12 * t); innen |= tief | (w & da & a(da))
            kn = 1 - (nx * a(nx) + ny * a(ny) + nz * a(nz)); innen |= (kn > knick) & da & a(da)
        for k in (aussen, innen): k[[0, -1]] = 0; k[:, [0, -1]] = 0
        ohne = np.isin(ids, [s.nr[k] for k, to in s.toene.items() if len(to) > 3 and to[3].get('ohne')])
        ink = (nd.distance_transform_edt(~aussen) < linie[0]) | ((nd.distance_transform_edt(~innen) < linie[1]) & ~ohne)
        bild[ink] = s.tinte
        if vorn is not None: bild = vorn(bild, s.xx, s.yy, s)
        # Farbauftrag: ein Hauch ungleichmäßig, wie auf billigem Karton
        k = nd.gaussian_filter(np.random.default_rng(4).normal(0, 1, (HO // 2, B // 2)).astype(np.float32), 1.1).repeat(2, 0).repeat(2, 1); bild = bild * (1 + k[..., None] * .035)
        im = Image.fromarray(np.clip(bild, 0, 255).astype(np.uint8)).resize((B // 2, HO // 2), Image.LANCZOS); im.save(os.path.join(HIER, f'druck-{s.name}.png')); return im
    def punkte(s, weite, winkel):
        yy, xx = np.mgrid[0:HO, 0:B].astype(np.float32); a = rad(winkel); u = (xx * math.cos(a) + yy * math.sin(a)) * math.pi / weite; v = (-xx * math.sin(a) + yy * math.cos(a)) * math.pi / weite; return (np.cos(u) * np.cos(v) + 1) / 2

# ---- Typografie: gehört zum Druck, darum kann das Motiv sie überlappen ----
def schr(name, gr): return ImageFont.truetype(os.path.join(HIER, name + '.ttf'), int(gr))
def wort(text, font, gr, farbe, breite=None, schraeg=0., dreh=0., tiefe=(0, 0), tief_farbe=None, kontur=0, kontur_farbe=None):
    """Ein Wort als RGBA-Bild: auf Breite gesetzt, geschert, gedreht, mit harter Tiefe nach rechts unten."""
    f = schr(font, gr)
    if breite: gr = gr * breite / (f.getbbox(text)[2] - f.getbbox(text)[0]); f = schr(font, gr)
    x0, y0, x1, y1 = f.getbbox(text); r = int(max(abs(tiefe[0]), abs(tiefe[1])) + kontur * 2 + 20); m = Image.new('L', (x1 - x0 + 2 * r, y1 - y0 + 2 * r)); ImageDraw.Draw(m).text((r - x0, r - y0), text, 255, f)
    a = np.asarray(m, np.float32) / 255; h, w = a.shape
    if schraeg: e = int(abs(schraeg) * h); m2 = Image.fromarray((np.pad(a, ((0, 0), (0, e))) * 255).astype(np.uint8)); a = np.asarray(m2.transform((w + e, h), Image.AFFINE, (1, schraeg, -e if schraeg > 0 else 0, 0, 1, 0), Image.BICUBIC), np.float32) / 255
    if dreh: a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).rotate(dreh, Image.BICUBIC, True), np.float32) / 255
    out = np.zeros((*a.shape, 4), np.float32)
    def lege(mask, f): out[..., :3] = out[..., :3] * (1 - mask[..., None]) + rgb(f) * mask[..., None]; out[..., 3] = np.maximum(out[..., 3], mask)
    if tief_farbe:
        n = int(max(abs(tiefe[0]), abs(tiefe[1]))); t = np.zeros_like(a)
        for i in range(1, n + 1): t = np.maximum(t, nd.shift(a, (tiefe[1] * i / n, tiefe[0] * i / n), order=0)) if i % 2 == 0 or i == n else t
        t = np.maximum(t, a)
        if kontur: lege(np.clip(kontur + 1 - nd.distance_transform_edt(t < .5), 0, 1), kontur_farbe)
        lege(t, tief_farbe)
    elif kontur: lege(np.clip(kontur + 1 - nd.distance_transform_edt(a < .5), 0, 1), kontur_farbe)
    lege(a, farbe); q = np.argwhere(out[..., 3] > .02); (ya, xa), (yb, xb) = q.min(0), q.max(0) + 1; return out[ya:yb, xa:xb]
def lege(bild, w, x, y):
    x, y = int(x), int(y); h, b = w.shape[:2]; xa, ya, xb, yb = max(0, x), max(0, y), min(B, x + b), min(HO, y + h)
    if xb <= xa or yb <= ya: return bild
    q = w[ya - y:yb - y, xa - x:xb - x]; a = q[..., 3:]; bild[ya:yb, xa:xb] = bild[ya:yb, xa:xb] * (1 - a) + q[..., :3] * a; return bild
def titel(bild, artikel, haupt, farbe, schatten, tinte, artikelfarbe=None, breite=1290, y=196):
    """Artikel klein, Hauptwort über die ganze Breite."""
    w = wort(haupt, 'titel', 400, farbe, breite, .16, 5.5, (22, 26), schatten, 9, tinte); a = wort(artikel, 'titel', 176, artikelfarbe or farbe, None, .16, 5.5, (9, 11), schatten, 8, tinte)
    lege(bild, w, (B - w.shape[1]) / 2, y + a.shape[0] * .52); lege(bild, a, (B - w.shape[1]) / 2 + 16, y); return bild
def streifen(bild, band, js, thema, tinte, hell, farben, obi=1.):
    """Kopfleiste, senkrechter Streifen mit dem Originaltitel (JavaScript) und Fußleiste."""
    t, h = rgb(tinte), rgb(hell); KO, FU = 158, 236; bild[:KO] = t; bild[HO - FU:] = t
    yy, xx = np.mgrid[0:KO, 0:B]
    for i, f in enumerate(farben): m = np.abs(xx + yy * .32 - (690 + i * 52)) < 18; bild[:KO][m & (yy > 30) & (yy < KO - 30)] = rgb(f)
    lege(bild, wort('Abendkurs', 'titel', 104, hell), 60, 42); z = wort(f'Band {band}', 'titel', 104, hell); lege(bild, z, B - 60 - z.shape[1], 42)
    # Obi
    o = wort(js, 'mono', 124 * obi, hell); o = np.rot90(o, -1); ob, oh = 176, o.shape[0] + 130; x0, y0 = B - ob - 44, HO - FU - oh - 66
    bild[y0:y0 + oh, x0:x0 + ob] = t; bild[y0 + 10:y0 + oh - 10, x0 + 10:x0 + 16] = h; bild[y0 + 10:y0 + oh - 10, x0 + ob - 16:x0 + ob - 10] = h; lege(bild, o, x0 + (ob - o.shape[1]) / 2, y0 + 65)
    # Fuß
    v = wort('VHS', 'titel', 176, hell, None, .12); y = HO - FU + (FU - v.shape[0]) // 2; lege(bild, v, 78, y); im = Image.new('L', (v.shape[1] + 60, v.shape[0] + 56)); ImageDraw.Draw(im).rectangle((0, 0, im.width - 1, im.height - 1), outline=255, width=9)
    k = np.asarray(im, np.float32) / 255; q = np.concatenate([np.broadcast_to(h, (*k.shape, 3)), k[..., None]], -1); lege(bild, q, 48, y - 28)
    x = 48 + im.width + 40
    for i, z in enumerate(('Video-Heim-', 'Schule')): lege(bild, wort(z, 'text', 60, hell), x, y + 2 + i * 68 + (0 if i else 0))
    z = wort(thema, 'titel', 128, hell); z = wort(thema, 'titel', 128, hell, 600) if z.shape[1] > 600 else z; lege(bild, z, B - 60 - z.shape[1], HO - FU / 2 - z.shape[0] / 2 + (8 if 'g' in thema else 0)); return bild
def scheibe(xx, yy, x, y, r): return (xx - x) ** 2 + (yy - y) ** 2 < r * r
def strahlen(xx, yy, x, y, n, dreh=0, anteil=.5): return ((np.arctan2(yy - y, xx - x) / TAU * n + dreh) % 1) < anteil
