"""Builds the whole village and writes public/village/. Run:  python scripts/models/village.py tall|wide|things [look out.png]
  look: only a quick picture with the camera of the website, nothing is written."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kit import *
import places, things, animals

ROOT = os.path.join(HERE, '..', '..'); OUT = os.path.join(ROOT, 'public', 'village')
VIEW = json.loads(subprocess.run(['node', '-e', "import('./src/three/view.ts').then(m=>console.log(JSON.stringify(m.VIEWS)))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

paint('earth', '#E0BE88', '#C9A268', bump=0.02); paint('stumps', '#F3D9A0', '#D9B878')

ROAD = dict(tall=(6.9, 0.95), wide=(7.5, 1.05))  # middle and half width of the road (z)
# What stands where: name, x, z, size, turn. Places move with view.ts, everything else is here.
def plan(shape):
    s = VIEW[shape]['spots']; g = VIEW[shape]['grow']; r = np.random.default_rng(11); t = []
    at = lambda place, x, z: (s[place][0] + x * g[place], s[place][2] + z * g[place])
    if shape == 'tall':
        t += [('banyan', *at('lake', -2.35, -4.2), 0.74, 20), ('asopalav', -7.55, -9.6, 0.95, 0), ('asopalav', -0.15, -13.2, 0.86, 40), ('neem', -1.5, -14.6, 0.85, 0), ('neem', -6.3, 0.2, 0.74, 120), ('neem', 6.5, 0.9, 0.80, 200), ('palm', 7.6, -12.6, 1.0, 0), ('palm', 6.5, -14.2, 0.82, 140), ('palm', -8.4, -13.8, 0.9, 200), ('neem', -10.2, -6.4, 0.95, 60), ('neem', 10.6, -8.2, 0.95, 0), ('neem', -10.0, 3.4, 0.85, 10), ('palm', 9.6, 3.2, 0.8, 30)]
        t += [('bush', -7.4, -5.4, 0.9, 0), ('rose', -5.9, 3.4, 0.7, 60), ('bush', -5.6, 4.6, 0.6, 0), ('rose', 5.7, 3.7, 0.75, 200), ('bush', 0.62, -8.6, 0.7, 0), ('bush', 7.4, -7.0, 0.9, 90), ('bush', -0.9, 2.2, 0.55, 0), ('rose', 0.75, 2.6, 0.5, 0)]
        t += [('banana', x, z, 1.0, a) for x, z, a in ((2.6, -13.9, 0), (4.0, -14.8, 70), (5.2, -14.3, 140), (-5.9, 1.9, 30))]
        wheat, crop, edge, count = [(-9, -2.6, -18.6, -15.4)], [(0.8, 9.5, -19.4, -16.2)], 21, 24
    else:
        t += [('banyan', *at('lake', -2.35, -4.2), 0.98, 20), ('asopalav', -17.2, -11.0, 1.12, 0), ('asopalav', -6.9, -13.6, 1.08, 40), ('asopalav', -18.8, -12.6, 1.0, 90), ('neem', -21.5, -6.6, 1.15, 0), ('neem', -11.6, 1.6, 0.98, 120), ('neem', 12.8, 1.9, 1.0, 200), ('neem', 21.4, -5.2, 1.2, 30), ('neem', -2.6, -17.0, 1.0, 80), ('neem', 25.5, 0.6, 1.1, 60), ('neem', -26.5, 1.2, 1.15, 60)]
        t += [('palm', 17.8, -13.4, 1.2, 0), ('palm', 19.2, -12.0, 1.0, 140), ('palm', -24.6, -12.2, 1.15, 200), ('palm', 5.6, -16.4, 1.0, 60), ('palm', -15.4, 3.6, 0.95, 20)]
        t += [('bush', -17.0, -7.2, 1.1, 0), ('rose', -10.2, 4.4, 0.85, 60), ('bush', -9.9, 5.6, 0.7, 0), ('rose', 10.6, 4.5, 0.9, 200), ('bush', 6.4, -11.4, 0.9, 0), ('bush', 16.4, -8.8, 1.1, 90), ('rose', -2.9, 3.3, 0.7, 0), ('rose', 3.9, 3.6, 0.7, 0), ('bush', 15.6, 4.2, 0.9, 10), ('bush', -16.4, 5.2, 0.9, 40), ('rose', 20.0, 3.4, 0.9, 0), ('rose', -21.0, 3.8, 0.9, 0)]
        t += [('banana', x, z, 1.15, a) for x, z, a in ((7.4, -16.2, 0), (8.6, -17.0, 70), (10.0, -16.4, 140), (17.0, -16.6, 30), (15.6, -17.2, 200), (-10.8, 3.0, 30), (-12.0, 4.0, 100))]
        wheat, crop, edge, count = [(-16.5, -4.4, -22, -16.6), (22, 34, -17, -9)], [(7, 21, -22.5, -18), (-37, -24.5, -18, -9)], 46, 64
    for name, fields in (('wheat', wheat), ('crop', crop)):
        for x0, x1, z0, z1 in fields:
            for z in np.arange(z0, z1, 0.62): t += [(name, x + r.uniform(-0.1, 0.1), z + r.uniform(-0.08, 0.08), r.uniform(0.95, 1.3), r.uniform(0, 360)) for x in np.arange(x0, x1, 0.62 if shape == 'tall' else 0.72)]
    for i in range(count): t.append(('far', -edge + 2 * edge * (i + r.uniform(0, 0.8)) / count, r.uniform(-28, -23.5), r.uniform(0.95, 1.7), r.uniform(0, 360)))
    for i in range(70 if shape == 'tall' else 260):
        x, z = r.uniform(-9, 9) if shape == 'tall' else r.uniform(-30, 30), r.uniform(-11, 9.6)
        if open_grass(shape, x, z): t.append(('bloom' if i % 5 == 0 else 'tuft', x, z, r.uniform(0.8, 1.35), r.uniform(0, 360)))
    light = ('banyan', 'neem', 'asopalav', 'palm', 'far', 'banana', 'rose', 'bush')  # their sunny side is painted on, so they may only turn a little
    t = [(k, x, z, size, (turn % 60) - 30 if k in light else turn) for k, x, z, size, turn in t]; few = [q for q in t if q[0] not in light]; r.shuffle(few)  # mixed, so a weak phone can leave out the last ones
    return [q for q in t if q[0] in light] + [(k, float(x), float(z), float(size), float(turn)) for k, x, z, size, turn in few]


def distance(px, pz, line):
    d = np.full(np.broadcast(px, pz).shape, 1e9)
    for (ax, az), (bx, bz) in zip(line, line[1:]):
        t = np.clip(((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1); d = np.minimum(d, np.hypot(px - ax - t * (bx - ax), pz - az - t * (bz - az)))
    return d


def lines(shape):
    """The earth paths that feet have made: from the road to every door, and round the open field."""
    s, g = VIEW[shape]['spots'], VIEW[shape]['grow']; rz = ROAD[shape][0]; h, b, c, l, k = s['home'], s['bus'], s['school'], s['lake'], s['child']; n = 0.30 if shape == 'tall' else 0.42
    m = -0.35 if shape == 'tall' else -1.4
    return [([(h[0] - 0.2 * g['home'], h[2] - 0.3), (h[0] - 0.1, rz)], n * 1.15), ([(m, rz), (m * 1.2, h[2] - 2.0), (m * 1.6, k[2] - 1.5), (c[0] * 0.55, c[2] + 0.9), (c[0], c[2] - 0.2)], n), ([(m * 1.5, k[2] - 1.2), (l[0] * 0.5, l[2] + 1.0), (l[0] + 0.1, l[2] - 0.1)], n), ([(b[0], b[2] - 0.6), (b[0], rz)], n * 1.7)]


def pond(shape):
    s, g = VIEW[shape]['spots']['lake'], VIEW[shape]['grow']['lake']; return s[0] + 0.1 * g, s[2] - 2.05 * g, 3.05 * g, 1.42 * g


def open_grass(shape, x, z):
    s, g = VIEW[shape]['spots'], VIEW[shape]['grow']
    for k in ('school', 'home', 'bus', 'lake'):
        if abs(x - s[k][0]) < 4.0 * g[k] and -6.0 * g[k] < z - s[k][2] < 0.35: return False
    if abs(z - ROAD[shape][0]) < ROAD[shape][1] + 0.35 or math.hypot(x, (z - s['child'][2])) < 1.1: return False
    return all(distance(np.array(x), np.array(z), l) > w + 0.15 for l, w in lines(shape))


def height(shape, x, z):
    """The land: nearly flat, a hollow for the lake, soft hills far away. So the picture ends in hills and not in a line."""
    px, pz, rx, rz = pond(shape); d = np.hypot((x - px) / rx, (z - pz) / rz); h = -0.75 * np.clip((1.12 - d) / 0.5, 0, 1) ** 1.2
    f = np.clip((-z - 20) / 9, 0, 1); f = f * f * (3 - 2 * f); w = 0.19 if shape == 'tall' else 0.115
    return h + f * (1.9 + 1.25 * np.sin(x * w + 0.9) + 0.6 * np.sin(x * w * 2.3 + 2)) - np.clip((-z - 33) / 6, 0, 1) * 5


def ground(shape):
    n, m = (26, 34) if shape == 'tall' else (38, 26); half = 0.60 if shape == 'tall' else 1.42; near, back = (12.5, -39) if shape == 'tall' else (13.5, -39)
    def at(u, v):
        z = near + (back - near) * v ** 1.25; depth = math.dist((0, VIEW[shape]['eye'][1], VIEW[shape]['eye'][2]), (0, 0, z)); x = (u * 2 - 1) * half * depth * 2 * math.tan(math.radians(VIEW[shape]['fov']) / 2) * 1.02
        return x, float(height(shape, np.array(x), np.array(z))), z
    v, f = sheet(at, n, m); return v, f


def cloudy(h, w, rough, seed):
    """Soft noise, 0 to 1. rough: 1 is fine, 2.4 is only big shapes."""
    r = np.random.default_rng(seed); f = np.fft.rfft2(r.normal(size=(h, w))); k = np.hypot(np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]); k[0, 0] = 1; a = np.fft.irfft2(f / k ** rough, (h, w)); a = (a - a.mean()) / a.std(); return np.clip(a * 0.22 + 0.5, 0, 1)


def ground_picture(shape):
    """The colours of the land, seen from above, before light falls on it."""
    X, dots = (26, 46) if shape == 'tall' else (72, 26); z0, z1 = -40, 14; w, h = int(2 * X * dots), int((z1 - z0) * dots); x = (np.arange(w) + 0.5) / dots - X; z = (np.arange(h) + 0.5) / dots + z0; x, z = np.meshgrid(x, z)
    big, mid, fine = cloudy(h, w, 2.1, 1), cloudy(h, w, 1.45, 2), cloudy(h, w, 0.8, 3); c = np.zeros((h, w, 3)); lay = lambda colour, a: c.__iadd__((linear(colour) - c) * np.clip(a, 0, 1)[..., None]); soft = lambda d, e: 1 / (1 + np.exp(np.clip(d / e, -40, 40))); s = VIEW[shape]['spots']; g = VIEW[shape]['grow']
    lay('#8CCB5C', np.ones((h, w))); lay('#A8DA6E', (big - 0.45) * 3); lay('#6FB54E', (0.46 - mid) * 3.2); lay('#C6E07A', (mid - 0.62) * 2.6); lay('#5DA548', (0.36 - fine) * 1.6)
    k = s['child']; field = np.hypot(x / (2.7 if shape == 'tall' else 7.0), (z - k[2] - (-1.4 if shape == 'tall' else -1.8)) / (3.4 if shape == 'tall' else 4.2)) - 1 + (mid - 0.5) * 0.5; lay('#BFE07F', soft(field, 0.12) * 0.75)
    # Fields far behind, in strips
    rng = np.random.default_rng(5); step = 5.2 if shape == 'tall' else 8.5
    for i, a in enumerate(np.arange(-X, X, step)):
        for zz, dz in ((-14.6 if shape == 'tall' else -16.2, 5.2), (-19.9 if shape == 'tall' else -21.5, 5.0)):
            colour = ('#EACB62', '#93C95B', '#C69660', '#79BB55', '#DDBE58')[(i * 2 + int(zz)) % 5]; inside = np.maximum(np.abs(x - a - step / 2 + (z - zz) * 0.12) - step / 2 + 0.16, np.abs(z - zz + dz / 2) - dz / 2 + 0.14) + (fine - 0.5) * 0.12
            lay(colour, soft(inside, 0.04) * (0.88 + 0.12 * np.sin(x * 10.5 + i))); lay('#6D8A3E', soft(inside, 0.04) * np.clip(np.sin(x * 9.6 + z * 1.1) - 0.45, 0, 1) * 0.35)
    # Yards and paths of earth
    earth = np.full((h, w), 1e9)
    for line, wide in lines(shape): earth = np.minimum(earth, distance(x, z, line) - wide)
    for key, a, b, dz in (('school', 3.6, 1.0, -0.2), ('home', 3.1, 0.8, -0.1), ('bus', 2.8, 0.7, 0.1)): earth = np.minimum(earth, (np.hypot((x - s[key][0]) / (a * g[key]), (z - s[key][2] - dz) / (b * g[key])) - 1) * b * g[key])
    earth = np.minimum(earth, (np.hypot((x - k[0]) / 0.95, (z - k[2]) / 0.55) - 1) * 0.55) + (mid - 0.5) * 0.55 + (fine - 0.5) * 0.18; lay('#C8AE72', soft(earth - 0.09, 0.06) * 0.7); lay('#E8CB98', soft(earth, 0.05)); lay('#D3AE76', soft(earth, 0.05) * np.clip((fine - 0.55) * 3, 0, 1))
    # A cricket pitch in the open field
    cz = -9.6; half = (0.75, 2.7); d = np.maximum(np.abs(x) - half[0], np.abs(z - cz) - half[1]) + (fine - 0.5) * 0.1
    if shape == 'wide': lay('#E2C48E', soft(d, 0.05) * 0.9)
    for e in (-1, 1) if shape == 'wide' else (): lay('#FFFFFF', soft(np.maximum(np.abs(x) - half[0] * 0.9, np.abs(z - cz - e * half[1] * 0.78) - 0.035), 0.012) * 0.9)
    # The lake: wet edge, then deep water below
    px, pz, rx, rz = pond(shape); d = (np.hypot((x - px) / rx, (z - pz) / rz) - 1) * rz; lay('#E4CF9E', soft(d - 0.24 + (mid - 0.5) * 0.3, 0.05)); lay('#B89B66', soft(d + 0.02, 0.05)); lay('#2E8FA8', soft(d + 0.22, 0.10))
    # The road
    rz, half = ROAD[shape]; d = np.abs(z - rz) - half; lay('#E3C58F', soft(d - 0.20 + (mid - 0.5) * 0.35, 0.06)); lay('#7B8494', soft(d + (fine - 0.5) * 0.05, 0.025)); lay('#6B7383', soft(d, 0.03) * np.clip((mid - 0.5) * 3, 0, 1) * 0.6)
    lay('#FFFFFF', soft(np.maximum(np.abs(z - rz) - 0.045, np.abs((x % 1.7) - 0.85) - 0.42), 0.012) * 0.92); lay('#FFFFFF', soft(np.abs(np.abs(z - rz) - half + 0.13) - 0.03, 0.012) * 0.75)
    return c, X, z0, z1


def town(shape):
    s, g = VIEW[shape]['spots'], VIEW[shape]['grow']; p = Pile()
    for k in ('school', 'lake', 'home', 'bus'): p.put(getattr(places, k)(), s[k][0], 0, s[k][2], grow=g[k])
    k, cz = 1.5, -9.6
    for e in (-1, 1) if shape == 'wide' else ():  # stumps
        for i in (-1, 0, 1): p.add(cyl(0.022 * k, 0.5 * k, 5), 'stumps', i * 0.08 * k, 0, cz + e * 2.3)
        p.add(box(0.22 * k, 0.03, 0.04), 'marigold', 0, 0.5 * k, cz + e * 2.3)
    # A hand pump on its round stone, between home and the field
    hx, hz = (-0.85, 0.9) if shape == 'tall' else (-2.7, 1.5); q = 0.62 if shape == 'tall' else 0.95
    pump = Pile().add(cyl(0.62, 0.14, 14), 'concrete').add(cyl(0.09, 1.05, 8), 'blue', 0, 0.14, 0).add(box(0.2, 0.26, 0.2, 0.03), 'blue', 0, 1.12, 0).add(tube([(0, 0.9, 0), (0.26, 0.9, 0.05), (0.3, 0.74, 0.06)], 0.045, 6), 'blue').add(tube([(0, 1.3, 0), (-0.35, 1.36, 0), (-0.78, 1.02, 0)], (0.035, 0.03, 0.04), 5), 'metal'); places.pot(pump, 0.34, 0.14, 0.12, 0.85); p.put(pump, hx, 0, hz, ry=15, grow=q)
    # A slide in the school yard
    sx, sz = (s['school'][0] + 2.55, s['school'][2] + 1.3) if shape == 'tall' else (s['school'][0] + 5.6, s['school'][2] - 0.6); q = 0.62 if shape == 'tall' else 1.05
    slide = Pile()
    for z in (-0.28, 0.28): slide.add(tube([(-0.95, 0, z), (-0.6, 1.5, z), (-0.35, 1.5, z)], 0.04, 5), 'blue').add(tube([(-0.35, 1.72, z), (0.3, 1.0, z), (1.0, 0.36, z), (1.5, 0.24, z)], 0.035, 5), 'red')
    for i in range(4): slide.add(box(0.05, 0.05, 0.56), 'blue', -0.88 + i * 0.075, 0.28 + i * 0.32, 0)
    slide.add(sheet(lambda u, v: (-0.45 + 1.95 * u, 1.5 * (1 - u) ** 1.25 * (1 - 0.12) + 0.18, (0.5 - v) * 0.52), 7, 1), 'marigold').add(tube([(0.45, 0, 0.2), (0.45, 0.6, 0.2)], 0.035, 5), 'blue').add(tube([(0.45, 0, -0.2), (0.45, 0.6, -0.2)], 0.035, 5), 'blue'); p.put(slide, sx, 0, sz, ry=-32, grow=q)
    # Low fence of wood along the fields
    r = np.random.default_rng(2); fence = [(-8.6, -14.0, -5.5)] if shape == 'tall' else [(-24, -15.6, -4.6), (6.2, -17.2, 22)]
    for x0, z, x1 in fence:
        xs = np.arange(x0, x1, 1.25)
        for x in xs: p.add(box(0.1, 0.72, 0.1), 'wood', x, 0, z, rz=r.uniform(-4, 4))
        for y in (0.28, 0.54): p.add(tube([(x, y + r.uniform(-0.03, 0.03), z + 0.07) for x in xs[::3]], 0.035, 4), 'wood')
    return p


def split(pile):
    """What the camera can see, and what it never sees (backs and undersides). The second part only throws shadow."""
    v = pile.points; loc = np.concatenate(pile.loc); a, b = Pile(), Pile()
    for f, c in zip(pile.f, pile.paint):
        n = np.zeros(3); q = v[f]
        for i in range(len(f)): n += np.cross(q[i], q[(i + 1) % len(f)])
        n /= max(np.linalg.norm(n), 1e-9); t = b if n[2] < -0.45 or n[1] < -0.5 else a; k = sum(map(len, t.v)); t.v.append(q); t.loc.append(loc[f]); t.f.append([k + i for i in range(len(f))]); t.paint.append(c)
    return a, b


def welded(pile):
    """Joins the points that split() took apart."""
    v = np.concatenate([pile.points, np.concatenate(pile.loc)], 1); u, back = np.unique(np.round(v, 5), axis=0, return_inverse=True); back = back.ravel(); p = Pile(); p.v, p.loc = [u[:, :3]], [u[:, 3:]]; p.f = [[int(back[i]) for i in f] for f in pile.f]; p.paint = pile.paint; return p


def water(shape):
    px, pz, rx, rz = pond(shape); n = 26; v = [(px, -0.17, pz)] + [(px + k * rx * math.cos(2 * math.pi * i / n), -0.17, pz + k * rz * math.sin(2 * math.pi * i / n)) for k in (0.6, 0.97) for i in range(n)]
    f = [[0, 1 + (i + 1) % n, 1 + i] for i in range(n)] + [[1 + i, 1 + (i + 1) % n, 1 + n + (i + 1) % n, 1 + n + i] for i in range(n)]; return np.array(v), f


def land_material(shape):
    c, X, z0, z1 = ground_picture(shape); h, w, _ = c.shape; i = bpy.data.images.new('land', w, h, float_buffer=True, alpha=False); i.colorspace_settings.name = 'Non-Color'; a = np.ones((h, w, 4), np.float32); a[..., :3] = c[::-1]; i.pixels.foreach_set(a.ravel())
    m = bpy.data.materials.new('land'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); out, d, p, g, q = [_node(t, 'ShaderNode' + k) for k in ('OutputMaterial', 'BsdfDiffuse', 'TexImage', 'NewGeometry', 'Mapping')]; p.image = i; p.extension = 'EXTEND'
    q.inputs['Scale'].default_value = (1 / (2 * X), 1 / (z1 - z0), 1); q.inputs['Location'].default_value = (0.5, z1 / (z1 - z0), 0); t.links.new(g.outputs['Position'], q.inputs[0]); t.links.new(q.outputs[0], p.inputs[0]); t.links.new(p.outputs[0], d.inputs[0]); t.links.new(d.outputs[0], out.inputs[0]); return m


def scene(shape, samples):
    """Everything in Blender. Gives the two things that get a baked picture: the ground and the town."""
    from kit import _node as n; globals()['_node'] = n
    new_scene(samples); g = Pile(); g.add(ground(shape), 'earth'); land = make(g, 'ground', 180); land.data.materials.clear(); land.data.materials.append(land_material(shape))
    seen, hidden = split(town(shape)); seen = welded(seen); make(hidden, 'backs'); houses = make(seen, 'town'); have = {}
    for name, x, z, size, turn in plan(shape):
        if name in ('tuft', 'bloom'): continue
        if name not in have: have[name] = make(things.REPEAT[name](False), name, 180); have[name].hide_render = True; have[name].location = (0, 0, -90)
        o = bpy.data.objects.new(name, have[name].data); bpy.context.collection.objects.link(o); o.location = (x, -z, float(height(shape, np.array(x), np.array(z)))); o.scale = (size,) * 3; o.rotation_euler[2] = math.radians(turn)
    return land, houses, seen


def land_uv(shape, points):
    """Where each point of the land is in its picture: as the camera sees it, so near things get many dots and far things few."""
    e, l = np.array(VIEW[shape]['eye'], float), np.array(VIEW[shape]['look'], float); f = (l - e) / np.linalg.norm(l - e); up = np.array((0, f[2] * -1, f[1])); near, back = points[:, 2].max(), points[:, 2].min()
    def row(z): return -((0 - e[1]) * up[1] + (z - e[2]) * up[2]) / ((0 - e[1]) * f[1] + (z - e[2]) * f[2])
    zs = np.linspace(back, near, 400); y = row(zs); y = (y - y[0]) / (y[-1] - y[0]); y = 0.86 * y + 0.14 * (zs - back) / (near - back); v = 1 - np.interp(points[:, 2], zs, y)
    half = 0.60 if shape == 'tall' else 1.42; depth = np.hypot(e[1], points[:, 2] - e[2]); return np.stack([points[:, 0] / (half * depth * 2 * math.tan(math.radians(VIEW[shape]['fov']) / 2) * 1.02) / 2 + 0.5, v], 1)


DARKEST = np.array([0.20, 0.14, 0.115])  # deep shade between walls and roofs is dark brown, never black


def bake(o, w, h, path, quality, margin):
    """Paints sun, shadow and sky into one picture."""
    from PIL import Image
    i = bpy.data.images.new('bake', w, h, float_buffer=True, alpha=False); i.colorspace_settings.name = 'Non-Color'
    for m in o.data.materials: n = _node(m.node_tree, 'ShaderNodeTexImage'); n.image = i; m.node_tree.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT', 'INDIRECT', 'DIFFUSE', 'EMIT'}, margin=margin, margin_type='EXTEND', use_clear=True)
    a = np.empty(w * h * 4, np.float32); i.pixels.foreach_get(a); a = a.reshape(h, w, 4)[::-1, :, :3]; Image.fromarray((np.maximum(screen(tone(a)), DARKEST) * 255 + 0.5).astype(np.uint8)).save(path, quality=quality, method=6)
    print(os.path.basename(path), os.path.getsize(path) // 1000, 'KB', flush=True)


def joined(points, uv, faces):
    """One point for each place in the picture; the same points are shared by all triangles that meet there."""
    rows, back = np.unique(np.round(np.concatenate([points, uv], 1), 5), axis=0, return_inverse=True); return rows[:, :3], rows[:, 3:], back.ravel()[faces]


def still(shape, samples):
    land, houses, seen = scene(shape, samples); m = Model(); os.makedirs(OUT, exist_ok=True)
    p, faces = ground(shape); uv = land_uv(shape, p); layer = land.data.uv_layers.new(name='uv')
    for l in land.data.loops: layer.data[l.index].uv = uv[l.vertex_index]
    tri = np.array([t for q in faces for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))]); a, b, c = p[tri[:, 0]], p[tri[:, 1]], p[tri[:, 2]]; eye = np.array(VIEW[shape]['eye'], float)
    tri = tri[(np.cross(b - a, c - a) * (eye - a)).sum(1) > 0]; m.mesh('ground', p, tri, uv=np.stack([uv[:, 0], 1 - uv[:, 1]], 1))
    bpy.ops.object.select_all(action='DESELECT'); houses.select_set(True); bpy.context.view_layer.objects.active = houses; houses.data.uv_layers.new(name='uv')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50), island_margin=0.0018 if shape == 'tall' else 0.0011, area_weight=0.0, correct_aspect=True); bpy.ops.object.mode_set(mode='OBJECT')
    me = houses.data; me.calc_loop_triangles(); q = np.array([v.co[:] for v in me.vertices]); q = np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1); at = np.array([l.vertex_index for l in me.loops]); u = np.array([d.uv[:] for d in me.uv_layers['uv'].data])
    points, uv, tri = joined(q[at], np.stack([u[:, 0], 1 - u[:, 1]], 1), np.array([t.loops[:] for t in me.loop_triangles])); m.mesh('town', points, tri, uv=uv)
    v, f = water(shape); m.mesh('water', v, np.array([t for q in f for t in ([q] if len(q) == 3 else [(q[0], q[1], q[2]), (q[0], q[2], q[3])])]))
    kinds = {}
    for k, x, z, size, turn in plan(shape): kinds.setdefault(k, []).append((x, float(height(shape, np.array(x), np.array(z))), z, (turn % 360) / 360, size))
    for k, rows in kinds.items(): m.places(k, rows)
    m.write(os.path.join(OUT, shape + '.glb')); print(shape, 'ground', len(faces) * 2, 'town', len(tri), flush=True)
    g, t = ((1024, 1024), (1024, 1024)) if shape == 'tall' else ((4096, 1024), (2048, 2048))
    bake(land, *g, os.path.join(OUT, f'ground-{shape}.webp'), 82, 8); bake(houses, *t, os.path.join(OUT, f'town-{shape}.webp'), 84, 4)


def moving():
    """Everything with its light painted into the points: things.glb, more.glb and the eight animals."""
    os.makedirs(OUT, exist_ok=True); new_scene(1)
    def put(m, name, pile): v, c, t = lit(pile, things.WIND.get(name)); m.mesh(name, v, t, colours=c); return len(t)
    a, b = Model(), Model()
    for k, fn in things.REPEAT.items(): put(a, k, fn(False)); put(b, k, fn(True))
    for k, fn in things.MOVE.items(): put(a, k, fn())
    a.write(os.path.join(OUT, 'things.glb')); b.write(os.path.join(OUT, 'more.glb'))
    for k, fn in animals.ANIMALS.items(): m = Model(); put(m, k, fn()); m.write(os.path.join(OUT, f'animal-{k}.glb'))
    print({f: os.path.getsize(os.path.join(OUT, f)) // 1000 for f in sorted(os.listdir(OUT))}, 'KB')


if __name__ == '__main__':
    shape = sys.argv[1]
    if shape == 'things': moving()
    elif 'look' in sys.argv:
        scene(shape, 14); paint('glass', '#58BEDD', '#4FB3D4'); make(Pile().add(water(shape), 'glass'), 'water')
        v = VIEW[shape]; w, h = (480, 700) if shape == 'tall' else (1440, 800); camera(v['eye'], v['look'], v['fov'], w, h); picture(sys.argv[-1])
    else: still(shape, int(sys.argv[2]) if len(sys.argv) > 2 else 128)
