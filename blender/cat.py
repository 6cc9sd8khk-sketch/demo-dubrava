# ДУБРАВА — студийные рендеры каталога. blender -b -P cat.py -- [ids...]
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, Matrix
D = os.path.dirname(os.path.abspath(__file__)); T = D + '/tex/'; PH = D + '/ph/'; OUT = D + '/../img/cat/'
os.makedirs(OUT, exist_ok=True)
WOOD = {'oak': ('oak_veneer_01', (1, 1, 1), 1), 'smk': ('white_oak_veneer', (.78, .66, .56), 1.25),
        'ash': ('white_maple_veneer', (.95, .95, 1.04), 1), 'wal': ('walnut_veneer', (.64, .54, .52), 1.2)}
VROT = {'oak_veneer_01', 'white_oak_veneer', 'walnut_veneer'}  # grain vertical in the image

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
    sc.cycles.samples = int(os.environ.get('SAMP', 48)); sc.cycles.use_denoising = True
    R = int(os.environ.get('RES', 1000)); sc.render.resolution_x = R; sc.render.resolution_y = int(R * 3.3 / 4)
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get('EXP', -0.75))
    sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.quality = 84
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.95, .92, .88, 1); bg.inputs[1].default_value = .35
    return sc

_M = {}
def wood(k):
    if k in _M: return _M[k]
    src, mul, g = WOOD[k]; m = bpy.data.materials.new('wood_' + k); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']
    uv = N.new('ShaderNodeUVMap'); mp = N.new('ShaderNodeMapping'); L.new(uv.outputs[0], mp.inputs[0])
    if src in VROT: mp.inputs['Rotation'].default_value = (0, 0, 0)
    else: mp.inputs['Rotation'].default_value = (0, 0, math.radians(90))
    def img(f, cs):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(T + f, check_existing=True)
        t.image.colorspace_settings.name = cs; L.new(mp.outputs[0], t.inputs[0]); return t
    d = img(src + '_diff_4k.jpg', 'sRGB'); r = img(src + '_rough_2k.jpg', 'Non-Color'); n = img(src + '_nor_gl_2k.jpg', 'Non-Color')
    gm = N.new('ShaderNodeGamma'); gm.inputs[1].default_value = g; L.new(d.outputs[0], gm.inputs[0])
    mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1
    L.new(gm.outputs[0], mu.inputs[6]); mu.inputs[7].default_value = (*mul, 1)
    hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = 1.12; L.new(mu.outputs[2], hs.inputs['Color'])
    L.new(hs.outputs[0], p.inputs['Base Color'])
    mr = N.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = .32; mr.inputs['To Max'].default_value = .55
    L.new(r.outputs[0], mr.inputs[0]); L.new(mr.outputs[0], p.inputs['Roughness'])
    nm = N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .6; L.new(n.outputs[0], nm.inputs[1]); L.new(nm.outputs[0], p.inputs['Normal'])
    p.inputs['Coat Weight'].default_value = .18; p.inputs['Coat Roughness'].default_value = .3
    _M[k] = m; return m

def flat(name, col, rough=.5, metal=0, sheen=0, bump=0):
    if name in _M: return _M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']
    p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if sheen: p.inputs['Sheen Weight'].default_value = sheen; p.inputs['Sheen Roughness'].default_value = .4
    if bump:
        tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 3
        L.new(tc.outputs['Object'], nz.inputs[0]); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .0008
        L.new(nz.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    _M[name] = m; return m

def linen(col=(.86, .83, .78)): return flat('linen%.2f%.2f' % col[:2], col, .85, sheen=.5, bump=.25)

def uvgrain(ob, g=None, s=.9):
    """UV per face: grain (texture V) along the object's longest local axis."""
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me)
    if g is None:
        xs = [v.co for v in bm.verts]; ext = [max(c[i] for c in xs) - min(c[i] for c in xs) for i in range(3)]; g = ext.index(max(ext))
    uvl = bm.loops.layers.uv.verify(); ox, oy = random.random(), random.random()
    for f in bm.faces:
        n = f.normal; a = max(range(3), key=lambda i: abs(n[i])); ax = [i for i in range(3) if i != a]
        if g in ax: v_ax = g; u_ax = ax[0] if ax[1] == g else ax[1]
        else: u_ax, v_ax = ax
        for l in f.loops: l[uvl].uv = (l.vert.co[u_ax] / s + ox, l.vert.co[v_ax] / s + oy)
    bm.to_mesh(me); bm.free()

def mk(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob); return ob

def box(name, size, loc, mat, bev=.003, seg=3, taper=None, rot=(0, 0, 0), g=None, smooth=True):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
        if taper and v.co.z < 0: v.co.x *= taper; v.co.y *= taper
    ob = mk(name, bm); ob.location = loc; ob.rotation_euler = rot
    if bev:
        m = ob.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = seg; m.limit_method = 'ANGLE'; m.harden_normals = False
    ob.data.materials.append(mat)
    if mat.name.startswith('wood_'): uvgrain(ob, g)
    if smooth:
        for p in ob.data.polygons: p.use_smooth = True
        ob.modifiers.new('w', 'WEIGHTED_NORMAL').keep_sharp = True
    return ob

def cyl(name, r1, r2, h, loc, mat, rot=(0, 0, 0), seg=32, bev=.002):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r2, radius2=r1, depth=h)
    ob = mk(name, bm); ob.location = loc; ob.rotation_euler = rot; ob.data.materials.append(mat)
    if mat.name.startswith('wood_'): uvgrain(ob, 2)
    for p in ob.data.polygons: p.use_smooth = len(p.vertices) == 4
    if bev: m = ob.modifiers.new('b', 'BEVEL'); m.width = bev; m.segments = 2; m.limit_method = 'ANGLE'
    return ob

def soft(name, size, loc, mat, rot=(0, 0, 0), lvl=3, squash=.0):
    """cushion / pillow / mattress: subdivided box"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    ob = mk(name, bm); ob.location = loc; ob.rotation_euler = rot; ob.data.materials.append(mat)
    b = ob.modifiers.new('b', 'BEVEL'); b.width = min(size) * .45; b.segments = 4
    s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = lvl
    if squash:
        c = ob.modifiers.new('c', 'CAST'); c.factor = squash; c.cast_type = 'SPHERE'
    for p in ob.data.polygons: p.use_smooth = True
    return ob

def ph(mid, scale=1):
    path = PH + mid + '/' + mid + '_2k.blend'
    with bpy.data.libraries.load(path, link=False) as (src, dst): dst.objects = [n for n in src.objects]
    obs = []
    for o in dst.objects:
        if o is None or o.type != 'MESH': continue
        bpy.context.scene.collection.objects.link(o); obs.append(o)
    for im in bpy.data.images:
        if im.filepath.startswith('//'):
            im.filepath = os.path.join(PH + mid, im.filepath[2:]); im.reload()
    # put on floor, centred
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    off = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    for o in obs:
        if o.parent is None: o.location -= off
    return obs

# ---------------- studio -----------------
def area(n, loc, size, e, col=(1, .97, .93), tgt=(0, 0, .4), sy=None):
    l = bpy.data.lights.new(n, 'AREA'); l.size = size; l.energy = e; l.color = col
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = bpy.data.objects.new(n, l); o.location = loc; bpy.context.scene.collection.objects.link(o)
    d = Vector(tgt) - Vector(loc); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return o

def studio(wall=None):
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=12); fl = mk('floor', bm); fl.is_shadow_catcher = True
    if wall is not None:
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6); w = mk('wall', bm)
        w.rotation_euler = (math.radians(90), 0, 0); w.location = (0, wall, 3); w.is_shadow_catcher = True
    area('key', (-2.6, -2.4, 3.0), 2.6, 330)
    area('fill', (3.2, -1.6, 1.4), 3.0, 150, (.93, .96, 1))
    area('rim', (1.2, 3.0, 3.2), 2.0, 200)
    area('top', (0, 0, 4.2), 3.0, 60)

def frame(az=32, el=14, lens=60, pad=1.12, tz=None):
    sc = bpy.context.scene; bpy.context.view_layer.update()
    obs = [o for o in sc.objects if o.type == 'MESH' and o.name not in ('floor', 'wall')]
    pts = [o.matrix_world @ Vector(c) for o in obs for c in o.bound_box]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    c = (mn + mx) / 2
    if tz is not None: c.z = tz
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    cam.data.lens = lens; cam.data.sensor_width = 36
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    # fit: project bbox corners into camera space and pick distance
    rot = (-d).to_track_quat('-Z', 'Y'); cam.rotation_euler = rot.to_euler()
    R = rot.to_matrix(); right = R @ Vector((1, 0, 0)); up = R @ Vector((0, 1, 0))
    corners = [Vector((x, y, z)) for x in (mn.x, mx.x) for y in (mn.y, mx.y) for z in (mn.z, mx.z)]
    asp = sc.render.resolution_x / sc.render.resolution_y; fx = 36 / 2 / cam.data.lens; fy = fx / asp
    dist = 0
    for p in corners:
        q = p - c; depth_off = q.dot(d)
        dist = max(dist, abs(q.dot(right)) / fx * pad + depth_off, abs(q.dot(up)) / fy * pad + depth_off)
    cam.location = c + d * dist

# ---------------- items -----------------
def leg_sq(n, x, y, h, w, m, taper=.72):
    return box(n, (w, w, h), (x, y, h / 2), m, bev=.003, taper=taper)

def table(L, W, H, m, top=.032, legs='sq', split=False):
    box('top', (L, W, top), (0, 0, H - top / 2), m, bev=.006, seg=4, g=0)
    if split:
        box('gap', (.0025, W + .002, top + .002), (0, 0, H - top / 2), flat('gapc', (.05, .04, .03), .8), bev=0)
    ah = .085
    box('apL', (L - .2, .024, ah), (0, W / 2 - .09, H - top - ah / 2), m, g=0); box('apR', (L - .2, .024, ah), (0, -W / 2 + .09, H - top - ah / 2), m, g=0)
    box('apA', (.024, W - .2, ah), (L / 2 - .09, 0, H - top - ah / 2), m, g=1); box('apB', (.024, W - .2, ah), (-L / 2 + .09, 0, H - top - ah / 2), m, g=1)
    for i, (sx, sy) in enumerate([(1, 1), (1, -1), (-1, 1), (-1, -1)]):
        leg_sq('leg%d' % i, sx * (L / 2 - .09), sy * (W / 2 - .09), H - top, .062, m)

def i_dining(): table(2.0, .95, .76, wood('oak'))
def i_ext():
    m = wood('wal'); table(1.8, .95, .76, m, split=True)
def i_desk():
    m = wood('ash'); H = .75
    box('top', (1.3, .62, .028), (0, 0, H - .014), m, bev=.005, seg=4, g=0)
    box('drw', (.52, .5, .11), (.28, 0, H - .028 - .055), m, g=0)
    box('drf', (.48, .012, .085), (.28, -.252, H - .028 - .055), m, bev=.002, g=0)
    box('pull', (.14, .014, .012), (.28, -.262, H - .028 - .045), flat('brass', (.75, .55, .3), .3, 1), bev=.002)
    for i, (sx, sy) in enumerate([(1, 1), (1, -1), (-1, 1), (-1, -1)]):
        leg_sq('leg%d' % i, sx * .6, sy * .26, H - .028, .045, m, .75)
    box('rail', (1.12, .02, .05), (0, .26, .14), m, g=0)

def i_chair(seat_soft=False, m=None):
    m = m or wood('oak'); sh = .45
    box('seat', (.46, .44, .036), (0, 0, sh - .018), m, bev=.012, seg=4, g=1)
    box('aF', (.32, .022, .06), (0, -.15, sh - .066), m, g=0); box('aB', (.32, .022, .06), (0, .165, sh - .066), m, g=0)
    box('aL', (.022, .3, .06), (-.17, 0, sh - .066), m, g=1); box('aR', (.022, .3, .06), (.17, 0, sh - .066), m, g=1)
    for i, (sx, sy) in enumerate([(1, -1), (-1, -1)]):
        cyl('lf%d' % i, .019, .014, sh - .03, (sx * .17, sy * .15, (sh - .03) / 2), m, rot=(math.radians(-3 * sy), math.radians(3 * sx), 0))
    for i, sx in enumerate((1, -1)):
        cyl('lb%d' % i, .019, .014, .84, (sx * .17, .165, .42), m, rot=(math.radians(-7), math.radians(4 * sx), 0))
    # bent back rail
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * .42, v.co.y * .022, v.co.z * .075))
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.x - e.verts[1].co.x) > .1], cuts=16)
    for v in bm.verts: v.co.y += (v.co.x / .21) ** 2 * .035
    ob = mk('rail', bm); ob.location = (0, .2, .78); ob.data.materials.append(m); uvgrain(ob, 0)
    b = ob.modifiers.new('b', 'BEVEL'); b.width = .006; b.segments = 3; b.limit_method = 'ANGLE'
    for p in ob.data.polygons: p.use_smooth = True
    for j, x in enumerate((-.09, -.045, 0, .045, .09)):
        cyl('sp%d' % j, .0075, .0075, .29, (x, .18 + (x / .21) ** 2 * .035, .6), m, rot=(math.radians(-7), 0, 0), seg=16)
    for i, sy in enumerate((-1, 1)):
        cyl('st%d' % i, .009, .009, .32, (0, sy * .155, .11), m, rot=(0, math.radians(90), 0), seg=16)
    if seat_soft:
        soft('cush', (.43, .40, .05), (0, -.005, sh + .02), linen((.43, .47, .38)), lvl=2)

def i_chairS():
    obs = ph('modern_arm_chair_01')

def i_coffee(): ph('modern_coffee_table_01')
def i_bar(): ph('bar_chair_round_01')
def i_tv(): ph('modern_wooden_cabinet')
def i_night(): ph('side_table_01')
def i_rack(): ph('wooden_display_shelves_01')

def carcass(Wd, Dp, Hh, z0, m, gtop=0):
    box('top', (Wd, Dp, .025), (0, 0, z0 + Hh - .0125), m, bev=.003, g=0)
    box('bot', (Wd - .04, Dp, .02), (0, 0, z0 + .01), m, bev=.002, g=0)
    box('sL', (.025, Dp, Hh - .025), (-Wd / 2 + .0125, 0, z0 + (Hh - .025) / 2), m, g=2)
    box('sR', (.025, Dp, Hh - .025), (Wd / 2 - .0125, 0, z0 + (Hh - .025) / 2), m, g=2)
    box('back', (Wd - .04, .01, Hh - .04), (0, Dp / 2 - .01, z0 + Hh / 2), m, g=2)

def front(n, w, h, x, z, Dp, m, pull='bar', g=0):
    box(n, (w, .02, h), (x, -Dp / 2 - .002, z), m, bev=.0025, g=g)
    blk = flat('black', (.03, .03, .03), .35, 1)
    if pull == 'bar': box(n + 'p', (min(.16, w * .45), .016, .012), (x, -Dp / 2 - .02, z + h * .32), blk, bev=.003)
    elif pull == 'v': box(n + 'p', (.012, .016, min(.32, h * .4)), (x, -Dp / 2 - .02, z), blk, bev=.003)
    elif pull == 'notch': box(n + 'p', (.12, .006, .02), (x, -Dp / 2 - .012, z + h / 2 - .02), flat('dark', (.06, .045, .035), .7), bev=.002)

def legs4(Wd, Dp, h, m, inset=.06, w=.04):
    for i, (sx, sy) in enumerate([(1, 1), (1, -1), (-1, 1), (-1, -1)]):
        leg_sq('L%d' % i, sx * (Wd / 2 - inset), sy * (Dp / 2 - inset), h, w, m, .7)

def i_chest():
    m = wood('wal'); Wd, Dp, Hh, z0 = .9, .46, .78, .16
    carcass(Wd, Dp, Hh, z0, m); legs4(Wd, Dp, z0, m)
    for j in range(3):
        h = (Hh - .05) / 3 - .006; front('d%d' % j, Wd - .06, h, 0, z0 + .03 + h / 2 + j * (h + .006), Dp, m, 'notch')

def i_ward():
    m = wood('oak'); Wd, Dp, Hh, z0 = 1.2, .6, 2.06, .08
    carcass(Wd, Dp, Hh, z0, m); box('plinth', (Wd - .06, Dp - .06, z0), (0, .02, z0 / 2), flat('dark', (.06, .045, .035), .7), bev=.002)
    for j, x in enumerate((-.29, .29)):
        front('dr%d' % j, .574, Hh - .05, x, z0 + Hh / 2, Dp, m, None, g=2)
        box('vp%d' % j, (.014, .016, .42), (x * .04 + (-.012 if x < 0 else .012) + (0), -Dp / 2 - .02, z0 + Hh * .52), flat('black', (.03, .03, .03), .35, 1), bev=.004)

def i_buffet():
    m = wood('ash'); Wd, Dp, Hh, z0 = 1.6, .46, .62, .2
    carcass(Wd, Dp, Hh, z0, m); legs4(Wd, Dp, z0, m, .08, .045)
    for j in range(4):
        w = (Wd - .06) / 4 - .005; x = -Wd / 2 + .03 + w / 2 + j * (w + .0067)
        front('f%d' % j, w, Hh - .06, x, z0 + Hh / 2, Dp, m, 'v' if j in (1, 2) else None, g=2)
    box('vp0', (.012, .016, .2), (-.012, -Dp / 2 - .02, z0 + Hh / 2), flat('black', (.03, .03, .03), .35, 1), bev=.003)

def bed(m, head='wood'):
    Wd, Ln, z = 1.66, 2.08, .3
    box('fr', (Wd, Ln, .2), (0, 0, z - .1 + .02), m, bev=.006, seg=3, g=1)
    for i, (sx, sy) in enumerate([(1, 1), (1, -1), (-1, 1), (-1, -1)]):
        leg_sq('L%d' % i, sx * (Wd / 2 - .08), sy * (Ln / 2 - .08), z - .18, .06, m, .8)
    soft('mat', (1.6, 2.0, .2), (0, -.01, z + .1), linen((.78, .76, .72)), lvl=2)
    soft('duv', (1.68, 1.3, .07), (0, -.38, z + .22), linen((.68, .64, .57)), lvl=2)
    soft('throw', (1.7, .42, .03), (0, -.82, z + .27), linen((.45, .49, .40)), lvl=2)
    soft('p1', (.62, .4, .14), (-.36, .74, z + .29), linen((.82, .81, .79)), rot=(math.radians(-14), 0, 0), lvl=3, squash=.25)
    soft('p2', (.62, .4, .14), (.36, .74, z + .29), linen((.82, .81, .79)), rot=(math.radians(-14), 0, 0), lvl=3, squash=.25)
    if head == 'wood':
        box('hb', (Wd, .04, .55), (0, Ln / 2 - .02, z + .2), m, bev=.006, g=0)
    else:
        box('hbw', (Wd + .1, .05, 1.0), (0, Ln / 2 + .005, .5), m, bev=.006, g=0)
        soft('hbs', (Wd, .1, .62), (0, Ln / 2 - .05, z + .42), linen((.43, .47, .38)), lvl=2)

def i_bed(): bed(wood('oak'))
def i_bedH(): bed(wood('wal'), 'soft')

def i_shelf():
    m = wood('smk')
    box('sh', (1.0, .22, .034), (0, -.11, .5), m, bev=.004, g=0)
    blk = flat('black', (.03, .03, .03), .35, 1)
    for x in (-.38, .38): box('br%d' % (x > 0), (.02, .16, .1), (x, -.08, .5 - .067), blk, bev=.002)
    cols = [(.12, .2, .16), (.55, .4, .26), (.78, .72, .6), (.2, .22, .26), (.6, .5, .38)]
    x = -.4
    for j, c in enumerate(cols):
        w = .028 + .012 * (j % 3); h = .2 + .03 * ((j * 7) % 3)
        box('bk%d' % j, (w, .16, h), (x + w / 2, -.12, .517 + h / 2), flat('bk%d' % j, c, .7), bev=.002); x += w + .003
    box('bkl', (.032, .17, .23), (x + .06, -.12, .517 + .11), flat('bkl', (.7, .62, .48), .7), bev=.002, rot=(0, math.radians(-14), 0))
    cyl('vase', .05, .065, .2, (.26, -.11, .617), flat('cer', (.55, .58, .5), .45), seg=48)
    cyl('bowl', .07, .045, .05, (.1, -.11, .542), flat('cer2', (.9, .88, .84), .35), seg=48)

ITEMS = {
    'dining': (i_dining, dict(az=30, el=16)), 'ext': (i_ext, dict(az=30, el=22)), 'coffee': (i_coffee, dict(az=30, el=20)),
    'desk': (i_desk, dict(az=32, el=14)), 'chair': (i_chair, dict(az=34, el=20)), 'chairS': (i_chairS, dict(az=34, el=12)),
    'bar': (i_bar, dict(az=30, el=10)), 'chest': (i_chest, dict(az=30, el=12)), 'ward': (i_ward, dict(az=28, el=8)),
    'tv': (i_tv, dict(az=26, el=12)), 'buffet': (i_buffet, dict(az=28, el=12)), 'bed': (i_bed, dict(az=36, el=22)),
    'bedH': (i_bedH, dict(az=36, el=20)), 'night': (i_night, dict(az=30, el=14)), 'rack': (i_rack, dict(az=28, el=10)),
    'shelf': (i_shelf, dict(az=24, el=8, wall=0)),
}
ids = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else list(ITEMS)
for k in ids:
    random.seed(k); sc = reset(); _M.clear()
    fn, opt = ITEMS[k]; opt = dict(opt); wall = opt.pop('wall', None)
    fn(); studio(wall); frame(**opt)
    sc.render.filepath = OUT + k + '.webp'; bpy.ops.render.render(write_still=True); print('done', k, flush=True)
    if os.environ.get('SAVE'): bpy.ops.wm.save_as_mainfile(filepath=D + '/out_' + k + '.blend')
