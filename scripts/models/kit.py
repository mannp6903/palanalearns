"""Tools for the Blender programs: simple shapes, colours, light, and a small glTF writer.

All sizes are metres in the axes of the website: x to the right, y up, z towards the child. Only make() turns them for Blender.
"""
import json, math, struct
import bpy, bmesh
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

INK, PINK, MARIGOLD, FIELD, LEAF, LAKE = '#14274A', '#C4125F', '#FFB81C', '#1E7B45', '#4BAE62', '#0B6E82'
CREAM, WHITE, WOOD, CLAY, STONE = '#F6E3BE', '#FBF7EC', '#7B4A2A', '#BF6238', '#B9AE9B'
SUN = Vector((-0.72, 0.80, 0.50)).normalized()  # where the sun stands: left, high, on the child's side
SUN_LIGHT, SKY_LIGHT, GROUND_LIGHT = np.array([3.05, 2.72, 2.18]), np.array([0.62, 0.80, 1.05]), np.array([0.34, 0.42, 0.20])


def linear(colour):
    """'#RRGGBB' to numbers that light can be multiplied with."""
    c = np.array([int(colour[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def screen(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def tone(c):
    """Light of the scene to light of the screen: bright walls keep their detail, shadows stay a little blue."""
    c = np.maximum(c, 0) * 0.92
    return np.clip(c * (1 + c * 0.16) / (1 + c * 0.62), 0, 1)


# ---- Shapes: each gives (points, faces). y = 0 is the bottom.
def box(w, h, d, cut=0.0, bottom=False):
    if cut:
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=cut, segments=1, affect='EDGES', profile=0.5)
        v = np.array([p.co[:] for p in bm.verts]) + (0, h / 2, 0); bm.verts.index_update()
        f = [[p.index for p in q.verts] for q in bm.faces if bottom or q.normal.y > -0.9]; bm.free()
        return v, f
    x, z = w / 2, d / 2
    v = np.array([(-x, 0, z), (x, 0, z), (x, 0, -z), (-x, 0, -z), (-x, h, z), (x, h, z), (x, h, -z), (-x, h, -z)], float)
    f = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]
    return v, f + ([[3, 2, 1, 0]] if bottom else [])


def lathe(profile, n=10, top=True, bottom=False):
    """Turns a line of (radius, height) round the middle, like a potter."""
    v, f = [], []
    for r, y in profile:
        v += [(r * math.cos(2 * math.pi * i / n), y, r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    for k in range(len(profile) - 1):
        for i in range(n):
            j = (i + 1) % n; a, b = k * n, (k + 1) * n
            if profile[k + 1][0] < 1e-6: f.append([a + j, a + i, b + i])
            elif profile[k][0] < 1e-6: f.append([a + i, b + i, b + j])
            else: f.append([a + j, a + i, b + i, b + j])
    last = (len(profile) - 1) * n
    if top and profile[-1][0] > 1e-6: f.append([last + i for i in reversed(range(n))])
    if bottom and profile[0][0] > 1e-6: f.append(list(range(n)))
    return np.array(v, float), f


def cyl(r, h, n=10, r2=None, top=True): return lathe([(r, 0), (r if r2 is None else r2, h)], n, top)


def ball(r=1.0, n=10, m=7):
    return lathe([(r * math.sin(math.pi * k / m) if 0 < k < m else 0, -r * math.cos(math.pi * k / m)) for k in range(m + 1)], n, False)


def tube(points, r, n=6, end=True):
    """A pipe along points. r is one number, or one for every point."""
    p = [Vector(q) for q in points]; rs = [r] * len(p) if np.isscalar(r) else list(r); v, f = [], []
    side = None
    for k, q in enumerate(p):
        way = (p[min(k + 1, len(p) - 1)] - p[max(k - 1, 0)]).normalized()
        if side is None: side = way.cross(Vector((0, 0, 1)) if abs(way.z) < 0.9 else Vector((1, 0, 0))).normalized()
        side = (side - way * side.dot(way)).normalized(); up = way.cross(side)
        v += [tuple(q + (side * math.cos(2 * math.pi * i / n) + up * math.sin(2 * math.pi * i / n)) * rs[k]) for i in range(n)]
    for k in range(len(p) - 1):
        for i in range(n): j = (i + 1) % n; f.append([k * n + i, k * n + j, (k + 1) * n + j, (k + 1) * n + i])
    if end: f += [list(reversed(range(n))), [(len(p) - 1) * n + i for i in range(n)]]
    return np.array(v, float), f


def prism(outline, d):
    """A flat shape in x and y, d deep (towards the child)."""
    n = len(outline); v = [(x, y, d / 2) for x, y in outline] + [(x, y, -d / 2) for x, y in outline]
    f = [list(range(n)), [n + i for i in reversed(range(n))]] + [[(i + 1) % n, i, n + i, n + (i + 1) % n] for i in range(n)]
    return np.array(v, float), f


def sheet(fn, a, b):
    """A cloth of a x b squares. fn(u, v) gives the point for u and v from 0 to 1."""
    v = [fn(i / a, j / b) for j in range(b + 1) for i in range(a + 1)]; w = a + 1
    return np.array(v, float), [[j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i] for j in range(b) for i in range(a)]


def turned(rx=0, ry=0, rz=0):
    r = lambda d, ax: np.array(Matrix.Rotation(math.radians(d), 3, ax))
    return r(ry, 'Y') @ r(rx, 'X') @ r(rz, 'Z')


class Pile:
    """Collects shapes with their paint. Remembers where each point was before the whole thing was moved (for patterns)."""
    def __init__(self): self.v, self.f, self.paint, self.loc = [], [], [], []

    def add(self, shape, paint, x=0, y=0, z=0, rx=0, ry=0, rz=0, grow=1):
        v, f = shape; v = (np.asarray(v) * grow) @ turned(rx, ry, rz).T + (x, y, z)
        if np.prod(np.broadcast_to(grow, 3)) < 0: f = [list(reversed(q)) for q in f]
        n = sum(map(len, self.v)); self.v.append(v); self.loc.append(v); self.f += [[i + n for i in q] for q in f]; self.paint += [paint] * len(f)
        return self

    def put(self, other, x=0, y=0, z=0, ry=0, grow=1):
        n = sum(map(len, self.v)); v = np.concatenate(other.v)
        self.v.append((v * grow) @ turned(0, ry, 0).T + (x, y, z)); self.loc.append(np.concatenate(other.loc))
        self.f += [[i + n for i in q] for q in other.f]; self.paint += other.paint
        return self

    @property
    def points(self): return np.concatenate(self.v)
    @property
    def triangles(self): return sum(len(q) - 2 for q in self.f)


# ---- Paint. A paint is a name in PAINT: colour, second colour, pattern.
PAINT = {}
HAZE = []  # pictures only (road.py): distance where the haze begins, where it ends, how much, and its light


def _unscreen(colour):
    """The light that looks like this colour after tone() and screen()."""
    x = np.linspace(0, 6, 4000); return np.interp(linear(colour), tone(x), x)


def paint(name, colour, other=None, kind='plain', scale=1.0, bump=0.0, mix=0.35, shine=0.0):
    PAINT[name] = dict(colour=colour, other=other or colour, kind=kind, scale=scale, bump=bump, mix=mix, shine=shine); return name


def _material(name):
    if name in bpy.data.materials: return bpy.data.materials[name]
    p = PAINT[name]; m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    new = lambda kind, **kw: _node(t, kind, **kw); link = t.links.new
    out, bsdf = new('ShaderNodeOutputMaterial'), new('ShaderNodeBsdfDiffuse'); link(bsdf.outputs[0], out.inputs[0])
    at = new('ShaderNodeAttribute', attribute_name='loc').outputs['Vector']
    noise = new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 1.6 * p['scale']; noise.inputs['Detail'].default_value = 5; link(at, noise.inputs['Vector'])
    mix = new('ShaderNodeMix', data_type='RGBA'); a, b = [(*linear(c), 1) for c in (p['colour'], p['other'])]
    mix.inputs['A'].default_value = a; mix.inputs['B'].default_value = b
    colour, height = mix.outputs['Result'], noise.outputs['Fac']
    if p['kind'] in ('tiles', 'planks', 'straw'):
        # loc: x along the wall, y up the roof. Every tile or plank gets its own shade.
        wide, high = dict(tiles=(0.30, 0.34), planks=(0.26, 9), straw=(0.10, 0.5))[p['kind']]; wide, high = wide / p['scale'], high / p['scale']
        snap = new('ShaderNodeVectorMath', operation='SNAP'); link(at, snap.inputs[0]); snap.inputs[1].default_value = (wide, high, 50)
        one = new('ShaderNodeTexWhiteNoise'); link(snap.outputs[0], one.inputs['Vector']); link(one.outputs['Value'], mix.inputs['Factor'])
        cut = new('ShaderNodeSeparateXYZ'); link(at, cut.inputs[0])
        rib = _math(t, 'ABSOLUTE', _math(t, 'SINE', _math(t, 'MULTIPLY', cut.outputs[0], math.pi / wide)))
        row = _math(t, 'FRACT', _math(t, 'DIVIDE', cut.outputs[1], high)) if p['kind'] == 'tiles' else None
        height = _math(t, 'ADD', rib, _math(t, 'MULTIPLY', row, -0.55)) if row else rib
        dark = new('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); dark.inputs['Factor'].default_value = 0.5; link(colour, dark.inputs['A'])
        grey = new('ShaderNodeCombineColor'); [link(_math(t, 'POWER', rib, 0.45), grey.inputs[i]) for i in range(3)]; link(grey.outputs[0], dark.inputs['B']); colour = dark.outputs['Result']
    else:
        ramp = new('ShaderNodeMapRange'); link(noise.outputs['Fac'], ramp.inputs['Value']); ramp.inputs['From Min'].default_value, ramp.inputs['From Max'].default_value = 0.35, 0.68; ramp.inputs['To Max'].default_value = p['mix'] * 2; link(ramp.outputs[0], mix.inputs['Factor'])
    link(colour, bsdf.inputs['Color'])
    edge = new('ShaderNodeBevel', samples=4); edge.inputs['Radius'].default_value = 0.035; normal = edge.outputs[0]
    if p['bump']:
        bump = new('ShaderNodeBump'); bump.inputs['Distance'].default_value = p['bump']; link(height, bump.inputs['Height']); link(normal, bump.inputs['Normal']); normal = bump.outputs[0]
    link(normal, bsdf.inputs['Normal']); last = bsdf.outputs[0]
    if p['kind'] == 'clear':
        see, both = new('ShaderNodeBsdfTransparent'), new('ShaderNodeMixShader'); both.inputs[0].default_value = 0.42; link(see.outputs[0], both.inputs[1]); link(last, both.inputs[2]); last = both.outputs[0]; link(last, out.inputs[0])
    if HAZE:
        near, far, much, colour = HAZE; deep = new('ShaderNodeMapRange'); link(new('ShaderNodeCameraData').outputs['View Distance'], deep.inputs['Value'])
        for k, q in (('From Min', near), ('From Max', far), ('To Max', much)): deep.inputs[k].default_value = q
        air, both = new('ShaderNodeEmission'), new('ShaderNodeMixShader'); air.inputs[0].default_value = (*_unscreen(colour), 1); link(deep.outputs[0], both.inputs[0]); link(last, both.inputs[1]); link(air.outputs[0], both.inputs[2]); link(both.outputs[0], out.inputs[0])
    return m


def _node(tree, kind, **kw):
    n = tree.nodes.new(kind)
    for k, v in kw.items(): setattr(n, k, v)
    return n


def _math(tree, op, a, b=None):
    n = _node(tree, 'ShaderNodeMath', operation=op)
    for i, q in enumerate((a, b)):
        if q is None: continue
        if hasattr(q, 'links'): tree.links.new(q, n.inputs[i])
        else: n.inputs[i].default_value = q
    return n.outputs[0]


def make(pile, name, angle=38):
    """A Blender object from a pile."""
    me = bpy.data.meshes.new(name); p = pile.points
    me.from_pydata([(x, -z, y) for x, y, z in p], [], pile.f)
    me.attributes.new('loc', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.concatenate(pile.loc).astype(np.float32).ravel())
    names = list(dict.fromkeys(pile.paint))
    for n in names: me.materials.append(_material(n))
    me.polygons.foreach_set('material_index', [names.index(n) for n in pile.paint])
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(angle)); me.validate(); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    return o


# ---- Light, camera, picture
def new_scene(samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; s.cycles.diffuse_bounces = 3
    s.view_settings.view_transform = 'Raw'
    w = bpy.data.worlds.new('sky'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*(SKY_LIGHT / SKY_LIGHT.max()), 1); w.node_tree.nodes['Background'].inputs[1].default_value = float(SKY_LIGHT.max())
    sun = bpy.data.lights.new('sun', 'SUN'); sun.color = SUN_LIGHT / SUN_LIGHT.max(); sun.energy = float(SUN_LIGHT.max()) * 1.15; sun.angle = math.radians(2.5)
    o = bpy.data.objects.new('sun', sun); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((SUN.x, -SUN.z, SUN.y)).to_track_quat('Z', 'Y'); s.collection.objects.link(o)
    return s


def camera(eye, look, fov, w, h):
    s = bpy.context.scene; c = bpy.data.cameras.new('camera'); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(fov); c.clip_end = 500
    o = bpy.data.objects.new('camera', c); s.collection.objects.link(o); s.camera = o
    e, l = Vector((eye[0], -eye[2], eye[1])), Vector((look[0], -look[2], look[1])); o.location = e; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (l - e).to_track_quat('-Z', 'Y')
    s.render.resolution_x, s.render.resolution_y = w, h


def picture(path):
    """A quick look with the real light. Goes through the same tone() as the baked pictures."""
    s = bpy.context.scene; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.filepath = path + '.exr'; bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(path + '.exr'); a = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(a); a = a.reshape(i.size[1], i.size[0], -1)[::-1, :, :3]
    from PIL import Image
    Image.fromarray((screen(tone(a)) * 255 + 0.5).astype(np.uint8)).save(path)


# ---- Light painted into the points, for everything that moves or is used many times
def _rays(n, seed=5):
    r = np.random.default_rng(seed); u, a = r.random(n), r.random(n) * 2 * math.pi; s = np.sqrt(u)
    return np.stack([s * np.cos(a), s * np.sin(a), np.sqrt(1 - u)], 1)


RAYS = _rays(56)


def lit(pile, wind=None, angle=38, floor=True):
    """Gives (points, colours with the wind in the 4th number, triangles). Light: sun with shadow, sky, and light thrown back by grass."""
    from mathutils import noise
    o = make(pile, 'lit', angle); me = o.data; me.calc_loop_triangles()
    p, loc = pile.points, np.concatenate(pile.loc); tree = BVHTree.FromPolygons([tuple(q) for q in p], pile.f)
    nor = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', nor); nor = nor.reshape(-1, 3); nor = np.stack([nor[:, 0], nor[:, 2], -nor[:, 1]], 1)
    names = [PAINT[m.name.split('.')[0]] for m in me.materials]; soft = getattr(pile, 'soft', {}); done, rows, index = {}, [], []
    jitter = [(SUN + Vector(r) * 0.05).normalized() for r in np.random.default_rng(2).normal(size=(5, 3))]
    def light(v, n):
        key = (v, *np.round(n, 1)); got = done.get(key)
        if got is None:
            n = Vector(n).normalized(); at = Vector(p[v]) + n * 0.03; t = n.orthogonal().normalized(); b = n.cross(t); sky = np.zeros(3)
            for x, y, z in RAYS:
                d = t * x + b * y + n * z
                if tree.ray_cast(at, d, 3.5)[0] is not None: sky += SKY_LIGHT * 0.22
                elif d.y >= 0: sky += SKY_LIGHT
                elif floor: sky += GROUND_LIGHT * 1.6
            seen = sum(tree.ray_cast(at, d, 14)[0] is None for d in jitter) / len(jitter); face = n.dot(SUN)
            got = done[key] = (sky / len(RAYS) + SUN_LIGHT * max(face, 0) * seen, SUN_LIGHT * max(face * 0.6 + 0.4, 0) * (0.35 + 0.65 * seen), sky / len(RAYS))
        return got
    seen_rows = {}
    for t in me.loop_triangles:
        q = names[t.material_index]
        for l, v in zip(t.loops, t.vertices):
            n = soft.get(v, nor[l]); hard, wrap, sky = light(v, n)
            f = noise.noise(Vector(loc[v]) * 1.7 * q['scale']) * 0.5 + 0.5; f = min(max((f - 0.3) * 2.2, 0), 1) * q['mix'] * 2
            c = (linear(q['colour']) * (1 - f) + linear(q['other']) * f) * ((wrap / SUN_LIGHT) ** 1.5 * SUN_LIGHT * 0.86 + sky * 0.62 if q['kind'] == 'leafy' else hard)
            row = (*np.round(p[v], 4), *np.round(tone(c), 4), round(float(wind(p[v])), 3) if wind else 0.0)
            if row not in seen_rows: seen_rows[row] = len(rows); rows.append(row)
            index.append(seen_rows[row])
    bpy.data.objects.remove(o); a = np.array(rows, np.float32); tri = np.array(index, np.uint32).reshape(-1, 3)
    return a[:, :3], a[:, 3:], tri


def shaped(pile, angle=38, floor=0.0, reach=1.1):
    """For models that a child turns: the light has to move over them, so it is not painted in. Gives (points, colours with the shine in the 4th number, triangles, normals).
    Only the dark of corners and folds is in the colours. shine: 0 dull, 0.5 painted, 0.85 metal, 1 gives light itself. floor: how high the ground is (None: the thing flies)."""
    from mathutils import noise
    o = make(pile, 'shaped', angle); me = o.data; me.calc_loop_triangles()
    p, loc = pile.points, np.concatenate(pile.loc); tree = BVHTree.FromPolygons([tuple(q) for q in p], pile.f)
    nor = np.empty(len(me.loops) * 3, np.float32); me.corner_normals.foreach_get('vector', nor); nor = nor.reshape(-1, 3); nor = np.stack([nor[:, 0], nor[:, 2], -nor[:, 1]], 1)
    names = [PAINT[m.name.split('.')[0]] for m in me.materials]; soft = getattr(pile, 'soft', {}); done, rows, index = {}, [], []
    def open_sky(v, n):
        key = (v, *np.round(n, 1)); got = done.get(key)
        if got is None:
            n = Vector(n).normalized(); at = Vector(p[v]) + n * 0.02; t = n.orthogonal().normalized(); b = n.cross(t); free = 0.0
            for x, y, z in RAYS:
                d = t * x + b * y + n * z; hit = tree.ray_cast(at, d, reach)[3]; far = hit if hit is not None else reach
                if floor is not None and d.y < 0: far = min(far, max(at.y - floor, 0) / -d.y * 1.6)
                free += min(far / reach, 1)
            got = done[key] = free / len(RAYS)
        return got
    seen_rows = {}
    for t in me.loop_triangles:
        q = names[t.material_index]
        for l, v in zip(t.loops, t.vertices):
            n = np.array(soft.get(v, nor[l]), float); n /= np.linalg.norm(n)
            f = noise.noise(Vector(loc[v]) * 1.7 * q['scale']) * 0.5 + 0.5; f = min(max((f - 0.3) * 2.2, 0), 1) * q['mix'] * 2
            c = (linear(q['colour']) * (1 - f) + linear(q['other']) * f) * (1 if q['shine'] == 1 else 0.36 + 0.64 * open_sky(v, n))
            row = (*np.round(p[v], 4), *np.round(c, 4), q['shine'], *np.round(n * 127).astype(int))
            if row not in seen_rows: seen_rows[row] = len(rows); rows.append(row)
            index.append(seen_rows[row])
    bpy.data.objects.remove(o); a = np.array(rows, np.float64); tri = np.array(index, np.uint32).reshape(-1, 3)
    return a[:, :3].astype(np.float32), a[:, 3:7].astype(np.float32), tri, a[:, 7:].astype(np.int8)


def blob(balls, tris, size=0.17, rough=0.10, seed=0):
    """Several balls (x, y, z, r, flat) grown into one skin, like the crown of a tree."""
    from mathutils import noise
    q = Pile()
    for x, y, z, r, *flat in balls: q.add(ball(r, 18, 12), 'leaf', x, y, z, grow=(1, flat[0] if flat else 1, 1))
    me = bpy.data.meshes.new('blob'); me.from_pydata([tuple(v) for v in q.points], [], q.f); o = bpy.data.objects.new('blob', me); bpy.context.collection.objects.link(o)
    def bake_in():
        new = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); o.modifiers.clear(); o.data = new; return new
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = size; new = bake_in()
    for v in new.vertices: v.co += v.normal * (noise.noise(v.co * 1.9 + Vector((seed * 7.1, 0, 0))) * rough * 2 + noise.noise(v.co * 4.3) * rough)
    d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / sum(len(f.vertices) - 2 for f in new.polygons); new = bake_in()
    out = np.array([v.co[:] for v in new.vertices]), [list(f.vertices) for f in new.polygons]; nor = np.array([v.normal[:] for v in new.vertices]); bpy.data.objects.remove(o)
    return out, nor


def leaves(p, skin, n, size, paints, seed=1):
    """Small leaves standing out of a crown. They take the light of the crown, so the tree looks soft and not like confetti."""
    (v, f), nor = skin; r = np.random.default_rng(seed); p.soft = getattr(p, 'soft', {})
    area = np.array([np.linalg.norm(np.cross(v[q[1]] - v[q[0]], v[q[2]] - v[q[0]])) for q in f]); pick = r.choice(len(f), n, p=area / area.sum())
    for k in pick:
        a, b = sorted(r.random(2)); w = np.array([a, b - a, 1 - b]); q = f[k][:3]; at, up = w @ v[q], w @ nor[q]
        if up[1] < -0.55: continue
        side = np.cross(up, r.normal(size=3)); side /= np.linalg.norm(side); out = up * 0.75 + np.cross(side, up) * r.uniform(-0.9, 0.9) + (0, -0.15, 0); s = size * r.uniform(0.7, 1.25); start = sum(map(len, p.v))
        p.add((np.array([at - up * 0.05, at + out * s * 0.5 + side * s * 0.36, at + out * s, at + out * s * 0.5 - side * s * 0.36]), [[0, 1, 2, 3]]), paints[int(r.integers(len(paints)))])
        for i in range(4): p.soft[start + i] = up
    return p


# ---- glTF: points, colours, pictures' places and triangles in one file.
# Points are stored as short whole numbers (KHR_mesh_quantization); the node of a mesh carries the size back.
class Model:
    def __init__(self): self.data, self.views, self.access, self.meshes, self.nodes, self.step = bytearray(), [], [], [], [], {}

    def _put(self, a, kind, what, normal=False, target=34962):
        a = np.ascontiguousarray(a); self.data += b'\0' * (-len(self.data) % 4); self.views.append(dict(buffer=0, byteOffset=len(self.data), byteLength=a.nbytes, target=target)); self.data += a.tobytes()
        self.access.append(dict(bufferView=len(self.views) - 1, componentType=what, count=len(a) if a.ndim > 1 else a.size, type=kind, **(dict(normalized=True) if normal else {}))); return len(self.access) - 1

    def mesh(self, name, points, triangles, colours=None, uv=None, normals=None, at=None):
        step = 2.0 ** -math.floor(math.log2(32767 / np.abs(points).max())); q = np.zeros((len(points), 4), np.int16); q[:, :3] = np.round(points / step); i = self._put(q, 'VEC3', 5122); self.views[-1]['byteStride'] = 8
        self.access[i].update(min=q[:, :3].min(0).tolist(), max=q[:, :3].max(0).tolist()); has = dict(POSITION=i)
        if colours is not None: has['COLOR_0'] = self._put((np.clip(colours, 0, 1) * 65535 + 0.5).astype(np.uint16), 'VEC4', 5123, True)
        if uv is not None: has['TEXCOORD_0'] = self._put((np.clip(uv, 0, 1) * 65535 + 0.5).astype(np.uint16), 'VEC2', 5123, True)
        if normals is not None: has['NORMAL'] = self._put(np.concatenate([normals, np.zeros((len(normals), 1), np.int8)], 1), 'VEC3', 5120, True); self.views[-1]['byteStride'] = 4
        small = len(points) < 65536; t = self._put(triangles.astype(np.uint16 if small else np.uint32).ravel(), 'SCALAR', 5123 if small else 5125, target=34963)
        self.meshes.append(dict(name=name, primitives=[dict(attributes=has, indices=t)])); self.step[len(self.meshes) - 1] = step; return self.node(name, len(self.meshes) - 1, at)

    def places(self, name, rows):
        """Where a plant stands: x, y, z, turn (0 to 1 is once round), size. Kept as points, so any 3D program can show them."""
        a = np.array(rows, np.float32); i = self._put(a[:, :3], 'VEC3', 5126); self.access[i].update(min=a[:, :3].min(0).tolist(), max=a[:, :3].max(0).tolist())
        self.meshes.append(dict(name='at.' + name, primitives=[dict(mode=0, attributes=dict(POSITION=i, TEXCOORD_0=self._put(a[:, 3:], 'VEC2', 5126)))])); return self.node('at.' + name, len(self.meshes) - 1)

    def node(self, name, mesh, at=None):
        """at: where the thing turns, in metres (a tail at its root, a wheel at its middle)."""
        self.nodes.append(dict(name=name, mesh=mesh, **(dict(scale=[self.step[mesh]] * 3) if mesh in self.step else {}), **(dict(translation=[float(q) for q in at]) if at else {}))); return len(self.nodes) - 1

    def write(self, path):
        self.data += b'\0' * (-len(self.data) % 4)
        j = json.dumps(dict(asset=dict(version='2.0', generator='Palana Learns'), scene=0, scenes=[dict(nodes=list(range(len(self.nodes))))], extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], nodes=self.nodes, meshes=self.meshes, accessors=self.access, bufferViews=self.views, buffers=[dict(byteLength=len(self.data))]), separators=(',', ':')).encode()
        j += b' ' * (-len(j) % 4)
        with open(path, 'wb') as f: f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(self.data)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(self.data), b'BIN\0') + self.data)
