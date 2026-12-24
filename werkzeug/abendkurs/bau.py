# Gemeinsame Bühnenwerkstatt für die fünf Panoramen.
# Koordinaten wie in der WebGL-Bühne: x nach rechts, y nach oben, z zum Betrachter.
import bpy, math, random, os, subprocess, sys
import numpy as np
from mathutils import Vector, Matrix
HIER = os.path.dirname(os.path.abspath(__file__))
rad = math.radians
TAU = math.pi * 2

def neu(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed)
    _mats.clear(); _mesh.clear()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.world = bpy.data.worlds.new('W')
    return s

def lin(h):
    if not isinstance(h, str): return tuple(h[:3])
    v = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v)

P = lambda x, y, z: Vector((x, -z, y))
_mats, _mesh = {}, {}
DUNST = None  # (farbe, beginn, laenge, staerke_max, leuchtkraft)

def mat(farbe, rau=.75, metall=0., licht=0., fleck=.18, skala=2.2, holz=None, glas=False, alpha=1., name=None, spec=.35):
    key = (farbe, rau, metall, licht, fleck, skala, holz, glas, alpha, name)
    if key in _mats: return _mats[key]
    m = bpy.data.materials.new(name or 'M'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    c = lin(farbe)
    if licht:
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*c, 1); e.inputs[1].default_value = licht
        _dunst(nt, e, out); _mats[key] = m; return m
    if glas:
        g = nt.nodes.new('ShaderNodeBsdfGlass'); g.inputs['Color'].default_value = (*c, 1); g.inputs['Roughness'].default_value = rau
        g.inputs['IOR'].default_value = 1.2
        nt.links.new(g.outputs[0], out.inputs[0]); _mats[key] = m; return m
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    b.inputs['Roughness'].default_value = rau; b.inputs['Metallic'].default_value = metall
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Alpha'].default_value = alpha
    if fleck:
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = skala; no.inputs['Detail'].default_value = 5; no.inputs['Roughness'].default_value = .62
        if holz: mp.inputs['Scale'].default_value = {'x': (.12, 1.6, 1.6), 'y': (1.6, 1.6, .12), 'z': (1.6, .12, 1.6)}[holz]; no.inputs['Scale'].default_value = skala * 4; no.inputs['Distortion'].default_value = .8
        ge = nt.nodes.new('ShaderNodeNewGeometry')
        nt.links.new(ge.outputs['Position'], mp.inputs[0]); nt.links.new(mp.outputs[0], no.inputs['Vector'])
        cr = nt.nodes.new('ShaderNodeValToRGB')
        lo = tuple(max(0, v * (1 - fleck * 1.6)) for v in c); hi = tuple(min(1, v * (1 + fleck * 1.5) + fleck * .012) for v in c)
        # Schatten leicht ins Blaue, Lichter leicht ins Warme: wie Gouache
        lo = (lo[0] * .94, lo[1] * .97, min(1, lo[2] * 1.06 + .002)); hi = (min(1, hi[0] * 1.05), hi[1], hi[2] * .94)
        cr.color_ramp.elements[0].position = .34; cr.color_ramp.elements[1].position = .68
        cr.color_ramp.elements[0].color = (*lo, 1); cr.color_ramp.elements[1].color = (*hi, 1)
        nt.links.new(no.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*c, 1)
    _dunst(nt, b, out)
    _mats[key] = m; return m

def _dunst(nt, sh, out):
    if not DUNST: nt.links.new(sh.outputs[0], out.inputs[0]); return
    f, a, l, mx, k = DUNST
    cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'
    mr.inputs[1].default_value = a; mr.inputs[2].default_value = a + l; mr.inputs[4].default_value = mx
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*lin(f), 1); e.inputs[1].default_value = k
    lp = nt.nodes.new('ShaderNodeLightPath'); mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
    nt.links.new(cd.outputs['View Distance'], mr.inputs[0]); nt.links.new(mr.outputs[0], mu.inputs[0]); nt.links.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
    mx = nt.nodes.new('ShaderNodeMixShader'); nt.links.new(mu.outputs[0], mx.inputs[0]); nt.links.new(sh.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])

def setze_dunst(*a):
    global DUNST; DUNST = a if a else None

def bildmat(pfad, licht=0., rau=.8, alpha=False):
    m = bpy.data.materials.new('B'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(pfad); t.interpolation = 'Cubic'; t.extension = 'EXTEND'
    if licht:
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = licht; nt.links.new(t.outputs[0], e.inputs[0]); s = e
    else:
        s = nt.nodes.new('ShaderNodeBsdfPrincipled'); s.inputs['Roughness'].default_value = rau; nt.links.new(t.outputs[0], s.inputs['Base Color'])
    if alpha:
        mx = nt.nodes.new('ShaderNodeMixShader'); tr = nt.nodes.new('ShaderNodeBsdfTransparent')
        nt.links.new(t.outputs[1], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(s.outputs[0], mx.inputs[2]); s = mx
    nt.links.new(s.outputs[0], out.inputs[0]); return m

def _obj(me, m, M=None, glatt=False):
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o)
    if m is not None:
        if not me.materials: me.materials.append(m)
        elif me.materials[0] != m:
            o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    if M is not None: o.matrix_world = M
    if glatt:
        for p in me.polygons: p.use_smooth = True
    return o

def netz(v, f, m, glatt=False, uv=None):
    me = bpy.data.meshes.new('m'); me.from_pydata([P(*p) for p in v], [], f); me.update()
    if uv:
        l = me.uv_layers.new()
        for poly in me.polygons:
            for li, vi in zip(poly.loop_indices, poly.vertices): l.data[li].uv = uv[vi]
    return _obj(me, m, None, glatt)

def M(x=0, y=0, z=0, rx=0, ry=0, rz=0, sx=1, sy=1, sz=1):
    # Drehungen in Grad um die Achsen der GL-Welt
    R = Matrix.Rotation(rad(ry), 4, 'Z') @ Matrix.Rotation(rad(rx), 4, 'X') @ Matrix.Rotation(rad(-rz), 4, 'Y')
    return Matrix.Translation(P(x, y, z)) @ R @ Matrix.Diagonal((sx, sz, sy, 1))

def kiste(x, y, z, w, h, d, m, ry=0, rx=0, rz=0, fase=0, eltern=None):
    """Kasten, Mittelpunkt in x/z, Unterkante in y."""
    if fase:
        k = ('k', round(w, 4), round(h, 4), round(d, 4), fase)
        if k not in _mesh:
            import bmesh
            bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
            bmesh.ops.scale(bm, vec=(w, d, h), verts=bm.verts)
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=fase, segments=2, affect='EDGES', profile=.6)
            me = bpy.data.meshes.new('k'); bm.to_mesh(me); bm.free(); _mesh[k] = me
        T = M(x, y + h / 2, z, rx, ry, rz)
        if eltern is not None: T = eltern @ T
        return _obj(_mesh[k], m, T)
    if 'k1' not in _mesh:
        me = bpy.data.meshes.new('k1')
        v = [(-.5, -.5, -.5), (.5, -.5, -.5), (.5, .5, -.5), (-.5, .5, -.5), (-.5, -.5, .5), (.5, -.5, .5), (.5, .5, .5), (-.5, .5, .5)]
        me.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); _mesh['k1'] = me
    T = M(x, y + h / 2, z, rx, ry, rz, w, h, d)
    if eltern is not None: T = eltern @ T
    return _obj(_mesh['k1'], m, T)

def rund(x, y, z, r, h, m, r2=None, seg=24, rx=0, rz=0, ry=0, glatt=True, eltern=None):
    """Zylinder oder Kegelstumpf, Unterkante in y (vor der Drehung um den Mittelpunkt)."""
    r2 = r if r2 is None else r2; k = ('r', round(r2 / r, 3) if r else 0, seg)
    if k not in _mesh:
        q = r2 / r if r else 0; v, f = [], []
        for i in range(seg):
            a = TAU * i / seg; v += [(math.cos(a), math.sin(a), -.5), (q * math.cos(a), q * math.sin(a), .5)]
        f = [(2 * i, 2 * ((i + 1) % seg), 2 * ((i + 1) % seg) + 1, 2 * i + 1) for i in range(seg)]
        f += [tuple(2 * i for i in reversed(range(seg))), tuple(2 * i + 1 for i in range(seg))]
        me = bpy.data.meshes.new('r'); me.from_pydata(v, [], f); me.update()
        if glatt:
            for p in me.polygons: p.use_smooth = len(p.vertices) == 4
        _mesh[k] = me
    T = M(x, y + h / 2, z, rx, ry, rz, r, h, r)
    if eltern is not None: T = eltern @ T
    return _obj(_mesh[k], m, T)

def kugel(x, y, z, r, m, seg=20, sy=1, eltern=None):
    k = ('s', seg)
    if k not in _mesh:
        import bmesh
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=1)
        me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        _mesh[k] = me
    T = M(x, y, z, 0, 0, 0, r, r * sy, r)
    if eltern is not None: T = eltern @ T
    return _obj(_mesh[k], m, T)

def dreh(x, y, z, prof, m, seg=32, sx=1, sz=1, glatt=True):
    v, f = [], []
    for r, h in prof:
        for i in range(seg): a = TAU * i / seg; v.append((x + r * math.cos(a) * sx, y + h, z + r * math.sin(a) * sz))
    for j in range(len(prof) - 1):
        for i in range(seg): a, b = j * seg + i, j * seg + (i + 1) % seg; f.append((a, a + seg, b + seg, b))
    return netz(v, f, m, glatt)

def rohr(pts, r, m, seg=6, r2=None):
    v, f = [], []; pts = [Vector(p) for p in pts]
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        u = t.cross(Vector((0, 1, 0)) if abs(t.y) < .95 else Vector((1, 0, 0))).normalized(); w = t.cross(u)
        rr = r if r2 is None else r + (r2 - r) * i / (len(pts) - 1)
        for j in range(seg): a = TAU * j / seg; q = p + (u * math.cos(a) + w * math.sin(a)) * rr; v.append(tuple(q))
    for i in range(len(pts) - 1):
        for j in range(seg): a, b = i * seg + j, i * seg + (j + 1) % seg; f.append((a, b, b + seg, a + seg))
    return netz(v, f, m, True)

def haengt(a, b, durch, n=16):
    """Durchhängendes Seil zwischen zwei Punkten."""
    out = []
    for i in range(n + 1):
        t = i / n; out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - durch * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t))
    return out

_fonts = {}
def schrift(text, x, y, z, hoehe, m, ry=0, rx=0, rz=0, dick=.01, font='barlow', mitte=True, sperr=1.):
    c = bpy.data.curves.new('t', 'FONT'); c.body = text
    pf = os.path.join(HIER, font + '.ttf')
    if os.path.exists(pf):
        if pf not in _fonts or _fonts[pf].name not in bpy.data.fonts: _fonts[pf] = bpy.data.fonts.load(pf)
        c.font = _fonts[pf]
    c.size = hoehe * 1.38; c.extrude = dick; c.align_x = 'CENTER' if mitte else 'LEFT'; c.align_y = 'CENTER'; c.space_character = sperr
    o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m)
    o.matrix_world = Matrix.Translation(P(x, y, z)) @ Matrix.Rotation(rad(ry), 4, 'Z') @ Matrix.Rotation(rad(90 + rx), 4, 'X') @ Matrix.Rotation(rad(rz), 4, 'Z')
    return o

def lampe(x, y, z, watt, farbe='#ffffff', r=.05, art='POINT', ziel=None, winkel=60, w=1, h=1):
    l = bpy.data.lights.new('l', art); l.energy = watt; l.color = lin(farbe)
    if art == 'AREA': l.shape = 'RECTANGLE'; l.size = w; l.size_y = h
    elif art == 'SUN': l.angle = rad(r)
    else: l.shadow_soft_size = r
    if art == 'SPOT': l.spot_size = rad(winkel); l.spot_blend = .5
    o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = P(x, y, z)
    if ziel: o.rotation_euler = (P(*ziel) - P(x, y, z)).to_track_quat('-Z', 'Y').to_euler()
    return o

def himmel(oben, mitte, unten, staerke=1., grund=None, hoch=.45):
    """Farbverlauf nach Höhe; mitte liegt am Horizont-Band."""
    w = bpy.context.scene.world; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld'); bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs[1].default_value = staerke
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB')
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.1; mr.inputs[2].default_value = hoch
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], mr.inputs[0]); nt.links.new(mr.outputs[0], cr.inputs[0])
    e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (*lin(grund or unten), 1); e[1].position = 1; e[1].color = (*lin(oben), 1)
    a = e.new(.19); a.color = (*lin(unten), 1); b = e.new(.5); b.color = (*lin(mitte), 1)
    nt.links.new(cr.outputs[0], bg.inputs[0]); nt.links.new(bg.outputs[0], out.inputs[0])

def kamera(eye, yaw=0, pitch=0, t=.2, b=-.4, cx=0, aspekt=2.4, breite=1200):
    s = bpy.context.scene; h = t - b; l, r = cx - aspekt * h / 2, cx + aspekt * h / 2
    T = max(abs(l), abs(r), abs(t), abs(b)) * 1.02
    c = bpy.data.cameras.new('K'); c.sensor_fit = 'HORIZONTAL'; c.angle = 2 * math.atan(T); c.clip_end = 2000
    o = bpy.data.objects.new('K', c); bpy.context.collection.objects.link(o)
    o.matrix_world = Matrix.Translation(P(*eye)) @ Matrix.Rotation(rad(-yaw), 4, 'Z') @ Matrix.Rotation(rad(90 + pitch), 4, 'X')
    s.camera = o; S = int(round(breite * 2 * T / (r - l)))
    s.render.resolution_x = s.render.resolution_y = S; s.render.resolution_percentage = 100
    s.render.use_border = s.render.use_crop_to_border = True
    s.render.border_min_x = (l + T) / (2 * T); s.render.border_max_x = (r + T) / (2 * T)
    s.render.border_min_y = (b + T) / (2 * T); s.render.border_max_y = (t + T) / (2 * T)

def rendern(name, proben=48, sprung=6):
    s = bpy.context.scene; c = s.cycles
    c.samples = proben; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = sprung; c.diffuse_bounces = 3; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 16
    c.sample_clamp_indirect = 4; c.caustics_reflective = c.caustics_refractive = False
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'
    s.view_layers[0].use_pass_mist = True
    pf = os.path.join(HIER, name + '.exr'); s.render.filepath = pf
    bpy.ops.render.render(write_still=True)
    return laden(pf)

def laden(pf):
    im = bpy.data.images.load(pf, check_existing=False); im.colorspace_settings.name = 'Non-Color'
    w, h = im.size; a = np.empty(w * h * im.channels, np.float32); im.pixels.foreach_get(a)
    return a.reshape(h, w, im.channels)[::-1].copy()

def weich(a, s):
    r = max(1, int(s * 2.6)); k = np.exp(-np.arange(-r, r + 1) ** 2 / (2 * s * s)); k /= k.sum()
    for ax in (0, 1):
        p = np.pad(a, [(r, r) if i == ax else (0, 0) for i in range(3)], 'edge')
        a = np.apply_along_axis(lambda m: np.convolve(m, k, 'valid'), ax, p) if a.shape[ax] < 64 else _falt(p, k, ax)
    return a.astype(np.float32)
def _falt(p, k, ax):
    out = 0
    for i, v in enumerate(k): out = out + v * np.take(p, range(i, p.shape[ax] - len(k) + 1 + i), ax)
    return out
def klein(a, f):
    h, w = a.shape[0] // f * f, a.shape[1] // f * f
    return a[:h, :w].reshape(h // f, f, w // f, f, 3).mean((1, 3))
def gross(a, h, w):
    y = np.linspace(0, a.shape[0] - 1, h); x = np.linspace(0, a.shape[1] - 1, w)
    y0 = np.floor(y).astype(int); x0 = np.floor(x).astype(int); y1 = np.minimum(y0 + 1, a.shape[0] - 1); x1 = np.minimum(x0 + 1, a.shape[1] - 1)
    fy = (y - y0)[:, None, None]; fx = (x - x0)[None, :, None]
    return (a[y0][:, x0] * (1 - fy) * (1 - fx) + a[y0][:, x1] * (1 - fy) * fx + a[y1][:, x0] * fy * (1 - fx) + a[y1][:, x1] * fy * fx).astype(np.float32)

def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)

def entwickeln(a, name, licht=1., schein=.12, schwelle=1., kontrast=1.06, satt=1.1, schatten=(0, 0, 0), lichter=(1, 1, 1), radius=None, schaerfe=9., alpha=1., korn=.012, vignette=.0, links=0., hinten=None):
    """Belichten, Lichtschein, Filmkurve, Pinsel, Farbstimmung."""
    H, W = a.shape[:2]; a = np.nan_to_num(a)
    if a.shape[2] == 4:
        if hinten is not None: a = a[..., :3] + hinten * (1 - np.clip(a[..., 3:], 0, 1))
        else: a = a[..., :3]
    a = a * licht
    if schein:
        hell = np.maximum(a - schwelle, 0); hell = hell / (1 + hell.max(2, keepdims=True) * .25); g = 0
        for f, s, q in ((4, 1.6, .5), (8, 2.2, .3), (16, 3., .2)):
            if min(H, W) // f > 8: g = g + q * gross(weich(klein(hell, f), s * W / 2400 * 1.2 + .6), H, W)
        a = a + g * schein * 6
    x = a * .9  # Filmkurve (Hable-ähnlich, weiche Schulter)
    x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14)
    x = srgb(x).astype(np.float32)
    r = radius if radius is not None else 6.5 * W / 2400
    ein, aus = os.path.join(HIER, name + '.ein'), os.path.join(HIER, name + '.aus')
    if r > 1:
        x.astype(np.float32).tofile(ein)
        subprocess.check_call([os.path.join(HIER, 'malen'), ein, aus, str(W), str(H), str(r), str(alpha), str(schaerfe)])
        x = np.fromfile(aus, np.float32).reshape(H, W, 3); os.remove(ein); os.remove(aus)
    l = x @ np.array([.3, .59, .11], np.float32)
    x = l[..., None] + (x - l[..., None]) * satt
    x = (x - .5) * kontrast + .5
    x = x + np.array(schatten, np.float32) * (1 - np.clip(l, 0, 1))[..., None] ** 2
    x = x * (1 - np.clip(l, 0, 1)[..., None] * (1 - np.array(lichter, np.float32)))
    if links: x = x * (1 - links * np.clip(1 - np.linspace(0, 1, W) / .42, 0, 1) ** 1.2)[None, :, None]
    if vignette:
        yy, xx = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]; x = x * (1 - vignette * np.clip((xx ** 2 + yy ** 2) / 2, 0, 1) ** 1.5)[..., None]
    if korn: x = x + np.random.default_rng(3).normal(0, korn, (H, W, 1)).astype(np.float32)
    im = (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)
    from PIL import Image
    Image.fromarray(im).save(os.path.join(HIER, name + '.png')); return im

# ---------- gemalter Himmel im Bildraum ----------
def rauschen(h, w, zelle, oktaven=5, seed=0, streck=(1, 1), rau=.55):
    rng = np.random.default_rng(seed); out = np.zeros((h, w), np.float32); amp, tot = 1., 0.
    yy, xx = np.arange(h) / h, np.arange(w) / h
    for o in range(oktaven):
        f = 2 ** o / zelle; gy, gx = int(f / streck[1]) + 4, int(f * w / h / streck[0]) + 4
        g = rng.random((gy, gx)).astype(np.float32)
        y, x = yy * f / streck[1], xx * f / streck[0]
        y0, x0 = y.astype(int), x.astype(int); fy, fx = y - y0, x - x0
        sy, sx = (fy * fy * (3 - 2 * fy))[:, None], (fx * fx * (3 - 2 * fx))[None]
        a, b, c, d = g[y0][:, x0], g[y0][:, x0 + 1], g[y0 + 1][:, x0], g[y0 + 1][:, x0 + 1]
        out += amp * ((a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy); tot += amp; amp *= rau
    return out / tot
def verlauf(h, w, stufen):
    y = np.linspace(0, 1, h); p = [s[0] for s in stufen]; c = np.array([lin(s[1]) for s in stufen])
    return np.repeat(np.stack([np.interp(y, p, c[:, i]) for i in range(3)], 1)[:, None], w, 1).astype(np.float32)
def wolken(bild, seed, zelle=.35, menge=.5, weichheit=.09, hell='#ffffff', dunkel='#555577', von=0, bis=1, streck=(2.2, 1), licht=(-.02, -.03), deck=1., rand=.35):
    """Haufenwolken: Dichte aus Rauschen, beleuchtete Oberkante, ruhige Unterseite."""
    h, w = bild.shape[:2]; n = rauschen(h, w, zelle, 6, seed, streck)
    y = np.linspace(0, 1, h)[:, None]; m = np.clip((y - von) / max(.001, (bis - von) * .3), 0, 1) * np.clip((bis - y) / max(.001, (bis - von) * .3), 0, 1)
    d = n - (1 - menge * m); a = np.clip(d / weichheit, 0, 1); a = a * a * (3 - 2 * a) * deck * (m > 0)
    dy, dx = int(licht[1] * h), int(licht[0] * h); n2 = np.roll(n, (-dy, -dx), (0, 1)); s = np.clip((n - n2) / .1 + rand, 0, 1)[..., None]
    c = np.array(lin(dunkel)) * (1 - s) + np.array(lin(hell)) * s
    return (bild * (1 - a[..., None]) + c * a[..., None]).astype(np.float32)
def sterne(bild, n, seed, bis=.5, kraft=1.):
    h, w = bild.shape[:2]; rng = np.random.default_rng(seed); b = bild.copy()
    for _ in range(n):
        y, x = int(rng.random() ** 1.4 * bis * h), int(rng.random() * (w - 3)); k = kraft * (.25 + rng.random() ** 3) * (1 - y / (bis * h)) 
        b[y:y + 2, x:x + 2] += k
    return b
