"""Everything that moves or stands in the village many times: trees, plants, the bus, birds, the kite, people. Light is painted into the points (kit.lit)."""
import math
import numpy as np
from kit import *
import places  # its colours are used here too

paint('bark', '#8A6243', '#6B4830'); paint('crown', '#5FAE4B', '#3D8A40', 'leafy', 0.7, mix=0.5); paint('crown2', '#8CC857', '#5FAE4B', 'leafy', mix=0.5); paint('deep', '#3E8F47', '#2A7340', 'leafy', 0.7, mix=0.5); paint('deep2', '#6DB24F', '#3E8F47', 'leafy', mix=0.5)
paint('frond', '#93CC55', '#5FA845', 'leafy', mix=0.5); paint('gold', '#F3CB5A', '#DDA93A', 'leafy', mix=0.5); paint('blade', '#8FCB58', '#5BA845', 'leafy', 2, mix=0.5); paint('far', '#69A85C', '#4C8E53', 'leafy', 0.4, mix=0.5)
paint('hide', '#3B3F4E', '#2B2E3A'); paint('horn', '#8E8478', '#6F675E'); paint('beak', '#FFA22B', '#F08A17'); paint('feather', '#FFFFFF', '#E9EEF2'); paint('hen', '#C4652F', '#A54D20'); paint('comb', '#E4473B')
paint('busred', '#E4473B', '#D33A2F'); paint('buscream', '#FFF3DA', '#F7E6C2'); paint('busglass', '#3F6E8C', '#2C5673'); paint('tyre', '#2A2F3A'); paint('cloud', '#FFFFFF', '#F6FAFD'); paint('light', '#FFE79A')
paint('kite1', '#B0105A', '#A60E54', 'leafy'); paint('kite2', '#93094A', '#8A0845', 'leafy'); paint('kitecap', MARIGOLD, '#F7A90F', 'leafy'); paint('skin', '#A9683F', '#99592F'); paint('skin2', '#8E5230', '#7E4526'); paint('hair', '#1E1B22'); paint('sari', '#E0447F', '#C72E69'); paint('sari2', '#FFC23D'); paint('cloth', '#F7F2E4', '#E6DFCB'); paint('shirt', '#2D8FC4', '#2379AB'); paint('shorts', '#27407A')

HIGH = 5.0
def sway(p): return min(max(p[1] / HIGH, 0), 1) ** 2


def tree(skin, trunk, colours, n, size, seed=1):
    p = Pile(); [p.add(tube(*t), 'bark') for t in trunk]
    return leaves(grown(p, skin, colours[0]), skin, n, size, colours, seed)


def grown(p, skin, colour):
    """Adds a crown whose light runs softly over it, without edges."""
    p.soft = getattr(p, 'soft', {}); start = sum(map(len, p.v)); p.add(skin[0], colour); p.soft.update({start + i: n for i, n in enumerate(skin[1])}); return p


def neem(more=False):
    s = blob([(-0.95, 3.0, 0.1, 1.05), (0.95, 3.1, -0.1, 1.1), (0, 3.95, 0, 1.15), (0.1, 3.2, 0.75, 0.95), (-0.35, 3.3, -0.8, 0.95), (0.6, 2.55, 0.5, 0.7)], 520 if more else 165, seed=1)
    return tree(s, [([(0, 0, 0), (0.05, 0.9, 0), (-0.05, 1.9, 0), (0, 3.0, 0)], (0.34, 0.22, 0.19, 0.12), 7, False), ([(0, 1.5, 0), (-0.55, 2.2, 0.1), (-0.95, 2.9, 0.1)], (0.13, 0.10, 0.05), 5, False), ([(0, 1.7, 0), (0.5, 2.3, 0), (0.95, 3.0, 0)], (0.12, 0.09, 0.05), 5, False)], ('crown', 'crown2'), 1100 if more else 62, 0.24 if more else 0.43, 3)


def banyan(more=False):
    s = blob([(-1.7, 3.0, 0.1, 1.05, 0.85), (1.7, 3.05, 0, 1.05, 0.85), (-0.7, 3.6, 0.1, 1.25, 0.85), (0.8, 3.65, 0, 1.25, 0.85), (0, 3.2, 0.95, 1.05, 0.85), (0, 3.3, -0.95, 1.1, 0.85), (-1.0, 2.9, 0.9, 0.8, 0.8), (1.1, 2.9, 0.8, 0.8, 0.8)], 760 if more else 290, seed=3)
    t = [([(0, 0, 0), (0.0, 0.7, 0), (-0.1, 1.5, 0), (0, 2.8, 0)], (0.62, 0.42, 0.36, 0.2), 9, False), ([(0, 1.2, 0), (-0.9, 2.0, 0.1), (-1.6, 2.9, 0.1)], (0.22, 0.17, 0.08), 6, False), ([(0, 1.3, 0), (0.95, 2.1, 0), (1.6, 2.9, 0)], (0.22, 0.17, 0.08), 6, False)]
    for x, z in ((-1.35, 0.35), (-0.75, 0.75), (1.25, 0.4), (0.7, 0.8), (1.75, 0.1), (-1.9, 0.0)): t.append(([(x * 1.05, 2.6, z), (x, 1.3, z), (x * 0.98, 0.3 if abs(x) < 1.3 else 0.95, z)], (0.05, 0.035, 0.05 if abs(x) < 1.3 else 0.012), 4, False))
    return tree(s, t, ('deep', 'deep2'), 1500 if more else 105, 0.25 if more else 0.42, 4)


def asopalav(more=False):
    """The tall narrow tree that stands beside schools in Gujarat."""
    p = Pile().add(cyl(0.13, 1.1, 6, 0.10, False), 'bark'); prof = [(0.05, 0.62), (0.62, 0.70)]
    for k in range(6): h = 0.70 + k * 0.62; w = 0.66 * (1 - (k / 6.6) ** 1.7); prof += [(w * 0.62, h + 0.42), (w * 0.93, h + 0.50)]
    prof += [(0.0, 5.05)]; v, f = lathe(prof, 12 if more else 7, False); r = np.random.default_rng(6); v = v + np.stack([r.normal(0, 0.035, len(v)), r.normal(0, 0.05, len(v)), r.normal(0, 0.035, len(v))], 1)
    nor = v * (1, 0, 1); nor = nor / np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-6) + (0, 0.25, 0); nor /= np.linalg.norm(nor, axis=1, keepdims=True)
    return leaves(grown(p, ((v, f), nor), 'deep'), ((v, f), nor), 700 if more else 60, 0.22 if more else 0.32, ('deep', 'deep2'), 5)


def palm(more=False):
    p = Pile().add(tube([(0, 0, 0), (0.12, 1.6, 0), (0.34, 3.2, 0), (0.62, 4.6, 0)], (0.24, 0.16, 0.13, 0.11), 7 if more else 5, False), 'bark').add(ball(0.2, 7, 4), 'frond', 0.62, 4.6, 0); n = 11
    for i in range(n):
        a, up, long = i * 2 * math.pi / n * 1.0 + 0.3, 0.55 if i % 2 else 0.95, 1.75 + 0.2 * math.sin(i * 5)
        def leaf(u, v, a=a, up=up, long=long):
            r, side = u * long, (v - 0.5) * 0.74 * math.sin(math.pi * (0.16 + 0.80 * u)); y = up * r - 0.62 * r * r - abs(v - 0.5) * 0.16
            return 0.62 + r * math.cos(a) - side * math.sin(a), 4.65 + y, r * math.sin(a) + side * math.cos(a)
        p.add(sheet(leaf, 6 if more else 3, 2), 'frond')
    for i in range(4): p.add(ball(0.12, 5, 3), 'clay', 0.62 + 0.16 * math.cos(i * 1.6), 4.45, 0.16 * math.sin(i * 1.6))
    return sunny(p, 'frond')


def sunny(p, *paints):
    """Thin leaves take the light from above on both sides, like real leaves that let the sun through."""
    p.soft = getattr(p, 'soft', {}); v = p.points; mid = v.mean(0)
    for f, c in zip(p.f, p.paint):
        if c in paints:
            for i in f: n = (v[i] - mid) * (0.35, 0, 0.35) + (0, 1, 0.25); p.soft[i] = n / np.linalg.norm(n)
    return p


def bush(more=False):
    s = blob([(-0.25, 0.32, 0, 0.42), (0.28, 0.36, 0.05, 0.45), (0, 0.5, -0.1, 0.42)], 150 if more else 56, 0.12, 0.06, 5); return leaves(grown(Pile(), s, 'crown'), s, 160 if more else 18, 0.17 if more else 0.26, ('crown', 'crown2'), 8)


def rose(more=False):
    p = bush(more); r = np.random.default_rng(3)
    for i in range(11 if more else 6): a, h = r.uniform(0, 6.3), r.uniform(0.35, 0.85); w = 0.62 * math.sqrt(max(0.05, 1 - (h / 0.98) ** 2)); p.add(ball(0.08, 5, 3) if more else ball(0.09, 4, 2), 'lotus' if i % 3 else 'marigold', w * math.cos(a), h, w * math.sin(a) * 0.8)
    return p


def far(more=False): return grown(Pile(), blob([(-0.7, 1.5, 0, 0.9), (0.75, 1.6, 0, 0.95), (0, 2.1, 0, 1.0)], 150 if more else 50, 0.2, 0.1, 7), 'far').add(cyl(0.16, 0.9, 4, top=False), 'bark')


def banana(more=False):
    p = Pile().add(cyl(0.085, 1.2, 6, 0.045), 'frond')
    for i in range(7):
        a, up, long = i * 2.4, 1.15 + 0.3 * (i % 3), 1.35
        def leaf(u, v, a=a, up=up, long=long): r, side = u * long, (0.5 - v) * 0.6 * math.sin(math.pi * (0.1 + 0.88 * u)); return r * math.cos(a) * 0.8 - side * math.sin(a), 1.1 + up * r - 0.85 * r * r, r * math.sin(a) * 0.8 + side * math.cos(a)
        p.add(sheet(leaf, 4 if more else 3, 2), 'frond')
    return sunny(p, 'frond')


def blades(n, h, wide, spread, colour, seed, ear=None):
    p, r = Pile(), np.random.default_rng(seed)
    for i in range(n):
        a, d, t = r.uniform(0, 6.3), r.uniform(0, spread), r.uniform(0.75, 1.15) * h; x, z, lean = d * math.cos(a), d * math.sin(a), r.uniform(0.05, 0.3) * h; s = wide / 2
        p.add((np.array([(x - s, 0, z), (x + s, 0, z), (x + lean * math.cos(a), t, z + lean * math.sin(a))]), [[0, 1, 2]]), colour)
        if ear: e = np.array((x + lean * math.cos(a), t, z + lean * math.sin(a))); p.add((np.array([e + (-0.05, -0.12, 0), e + (0, -0.24, 0), e + (0.05, -0.12, 0), e + (0.02, 0.14, 0)]), [[0, 1, 2, 3]]), ear)
    n = sum(map(len, p.v)); p.soft = {i: np.array((0, 0.9, 0.44)) for i in range(n)}; return p


def wheat(more=False): return blades(14 if more else 6, 0.72, 0.05, 0.3, 'blade', 2, 'gold')
def crop(more=False): return blades(16 if more else 7, 0.42, 0.10, 0.26, 'blade', 9)
def tuft(more=False): return blades(9 if more else 5, 0.24, 0.05, 0.13, 'blade', 4)


def bloom(more=False):
    p = blades(5, 0.22, 0.05, 0.12, 'blade', 6)
    for i, (x, z, h) in enumerate(((-0.1, 0.03, 0.3), (0.08, 0.08, 0.24), (0.04, -0.1, 0.34))): p.add(ball(0.055, 5, 3) if more else ball(0.06, 4, 2), ('marigold', 'lotus', 'white')[i], x, h, z)
    return p


# ---- The bus. It looks to the right (+x). Wheels are extra, so they can turn.
def busbody():
    p = Pile(); L, W = 4.7, 1.8
    p.add(box(L, 0.95, W, 0.12), 'busred', 0, 0.42, 0).add(box(L - 0.06, 0.12, W + 0.03), 'buscream', 0, 1.06, 0).add(box(L - 0.14, 0.92, W - 0.08, 0.10), 'buscream', -0.03, 1.28, 0).add(box(L - 0.5, 0.10, W - 0.35, 0.03), 'white', -0.1, 2.18, 0)
    for s in (-1, 1):
        for i in range(5): p.add(box(0.60, 0.54, 0.04), 'busglass', -1.78 + i * 0.74, 1.46, s * (W / 2 - 0.035))
        p.add(box(0.5, 1.25, 0.05), 'busglass' if s > 0 else 'buscream', 1.88, 0.66, s * (W / 2 + 0.0))
        for x in (-1.42, 1.32): p.add(cyl(0.48, 0.04, 14), 'tyre', x, 0.44, s * (W / 2 - 0.015), rx=90)
        p.add(cyl(0.12, 0.06, 9), 'light', 2.35, 0.78, s * 0.6, rz=-90)
    p.add(box(0.05, 0.68, W - 0.36), 'busglass', 2.29, 1.42, 0).add(box(0.05, 0.30, 0.86), 'metal', 2.36, 0.62, 0).add(box(0.16, 0.16, W - 0.1, 0.04), 'metal', 2.38, 0.36, 0).add(box(0.05, 0.5, W - 0.5), 'busglass', -2.32, 1.46, 0)
    # Luggage on the roof
    p.add(box(0.75, 0.30, 0.6, 0.05), 'wood', -1.1, 2.28, 0.1).add(box(0.6, 0.36, 0.75, 0.08), 'marigold', -0.25, 2.28, -0.1).add(cyl(0.2, 0.62, 8), 'green', 0.45, 2.48, 0.3, rx=90)
    return p


def wheel(): return Pile().add(cyl(0.40, 0.26, 14), 'tyre', 0, 0, -0.13, rx=90).add(cyl(0.22, 0.05, 10), 'metal', 0, 0, 0.12, rx=90).add(box(0.34, 0.06, 0.03), 'tyre', 0, -0.03, 0.17).add(box(0.06, 0.34, 0.03), 'tyre', 0, -0.17, 0.17)


# ---- Animals of the village
def buffalo():
    p = Pile().add(ball(0.5, 11, 8), 'hide', 0, 0.92, 0, grow=(1.55, 0.92, 0.95)).add(ball(0.4, 8, 6), 'hide', 0.55, 1.05, 0)
    for x, z in ((-0.5, 0.25), (-0.5, -0.25), (0.48, 0.25), (0.48, -0.25)): p.add(lathe([(0.12, 0), (0.10, 0.05), (0.09, 0.35), (0.15, 0.75)], 7, False), 'hide', x, 0, z)
    return p.add(tube([(-0.76, 1.05, 0), (-0.95, 0.8, 0.02), (-0.93, 0.45, 0.04)], (0.04, 0.03, 0.06), 5), 'hide')


def buffalohead():
    p = Pile().add(ball(0.27, 8, 6), 'hide', 0.12, 0.02, 0, grow=(1.35, 0.95, 0.9)).add(ball(0.17, 7, 4), 'horn', 0.42, -0.06, 0, grow=(0.8, 0.8, 1.05))
    for s in (-1, 1):
        p.add(tube([(0.0, 0.18, s * 0.14), (-0.10, 0.27, s * 0.38), (-0.05, 0.46, s * 0.46), (0.04, 0.54, s * 0.32)], (0.07, 0.06, 0.045, 0.01), 5, False), 'horn').add(ball(0.12, 6, 4), 'hide', -0.05, 0.05, s * 0.34, grow=(0.6, 0.5, 1.3)).add(ball(0.04, 6, 4), 'white', 0.30, 0.10, s * 0.18).add(ball(0.03, 5, 3), 'hair', 0.33, 0.10, s * 0.19)
    return p


def duck():
    return Pile().add(ball(0.30, 8, 5), 'feather', 0, 0.12, 0, grow=(1.35, 0.72, 0.9)).add(ball(0.12, 5, 3), 'feather', -0.40, 0.24, 0, grow=(1.3, 0.7, 0.8)).add(tube([(0.22, 0.18, 0), (0.33, 0.34, 0), (0.32, 0.46, 0)], (0.13, 0.09, 0.09), 5, False), 'feather').add(ball(0.15, 7, 5), 'feather', 0.34, 0.52, 0).add(ball(0.08, 5, 3), 'beak', 0.50, 0.49, 0, grow=(1.35, 0.5, 1)).add(ball(0.028, 5, 3), 'hair', 0.42, 0.57, 0.11).add(ball(0.028, 5, 3), 'hair', 0.42, 0.57, -0.11)


def hen():
    p = Pile().add(ball(0.2, 7, 5), 'hen', 0, 0.30, 0, grow=(1.2, 0.95, 0.85)).add(tube([(0.12, 0.36, 0), (0.22, 0.52, 0)], (0.12, 0.08), 6, False), 'hen').add(ball(0.085, 6, 4), 'hen', 0.23, 0.55, 0).add(ball(0.05, 5, 3), 'beak', 0.33, 0.54, 0, grow=(1.2, 0.6, 0.6)).add(ball(0.05, 5, 3), 'comb', 0.22, 0.645, 0, grow=(1.4, 1, 0.5))
    for i in range(3): p.add(ball(0.12, 4, 3), 'hide', -0.24, 0.42 + i * 0.03, (i - 1) * 0.07, rz=35, grow=(0.6, 1.5, 0.35))
    for s in (-1, 1): p.add(cyl(0.015, 0.16, 4), 'beak', 0.02, 0, s * 0.07).add(ball(0.016, 4, 3), 'hair', 0.28, 0.57, s * 0.07)
    return p


def bird():
    """Wings to both sides (z). The wind number says how much a point beats."""
    return Pile().add(ball(0.09, 6, 4), 'feather', 0, 0, 0, grow=(2.0, 0.8, 0.8)).add((np.array([(0.08, 0.02, 0), (-0.10, 0.02, 0), (-0.14, 0.03, 0.30), (0.02, 0.03, 0.30), (-0.16, 0.02, 0.62)]), [[0, 1, 2, 3], [3, 2, 4]]), 'feather').add((np.array([(0.08, 0.02, 0), (-0.10, 0.02, 0), (-0.14, 0.03, -0.30), (0.02, 0.03, -0.30), (-0.16, 0.02, -0.62)]), [[3, 2, 1, 0], [4, 2, 3]]), 'feather')


def cloud(): return grown(Pile(), blob([(-1.25, 0.45, 0, 0.62), (-0.4, 0.75, 0, 0.92), (0.65, 0.68, 0.05, 0.82), (1.45, 0.42, 0, 0.55), (0.1, 0.4, 0.45, 0.7)], 170, 0.13, 0.02, 9), 'cloud')


def person(kind):
    """Small, kind people without a face of anybody real: 'teacher' waves, 'farmer' stands in the field, 'girl' plays."""
    p = Pile(); skin = 'skin' if kind != 'farmer' else 'skin2'
    if kind == 'teacher':
        p.add(lathe([(0.27, 0), (0.25, 0.3), (0.17, 0.78), (0.20, 1.02), (0.08, 1.16)], 10), 'sari').add(tube([(-0.17, 1.1, 0.1), (0.05, 0.86, 0.2), (0.22, 0.62, 0.12)], (0.06, 0.07, 0.06), 5), 'sari2'); h = 1.33
    elif kind == 'farmer':
        for s in (-1, 1): p.add(cyl(0.06, 0.5, 6, 0.07), 'skin2', s * 0.09, 0, 0)
        p.add(lathe([(0.20, 0.36), (0.19, 0.6), (0.18, 0.95), (0.08, 1.12)], 9), 'cloth'); h = 1.28; p.add(lathe([(0.15, 0), (0.21, 0.07), (0.17, 0.17), (0.05, 0.22)], 9), 'busred', 0, h + 0.07, 0)
    else:
        for s in (-1, 1): p.add(cyl(0.05, 0.4, 6, 0.055), 'skin', s * 0.08, 0, 0)
        p.add(lathe([(0.24, 0.32), (0.16, 0.62), (0.15, 0.82), (0.07, 0.94)], 9), 'marigold'); h = 1.10
        for s in (-1, 1): p.add(ball(0.06, 6, 4), 'hair', s * 0.17, h - 0.02, -0.05).add(ball(0.035, 5, 3), 'line', s * 0.14, h + 0.03, -0.03)
    p.add(ball(0.16, 8, 6), skin, 0, h, 0).add(ball(0.172, 8, 6), 'hair', 0, h + 0.03, -0.035, grow=(1, 0.95, 0.95) if kind != 'farmer' else 0.5)
    if kind == 'teacher': p.add(ball(0.085, 7, 5), 'hair', 0, h + 0.02, -0.19)
    for s in (-1, 1): p.add(ball(0.018, 5, 3), 'hair', s * 0.06, h + 0.01, 0.152)
    a = h - 0.26
    p.add(tube([(0.15, a, 0), (0.34, a + 0.16, 0.05), (0.40, a + 0.44, 0.08)] if kind != 'farmer' else [(0.16, a, 0), (0.28, a - 0.18, 0.1), (0.30, a - 0.1, 0.25)], (0.05, 0.042, 0.045), 6), skin)
    p.add(tube([(-0.15, a, 0), (-0.25, a - 0.24, 0.03), (-0.22, a - 0.46, 0.08)], (0.05, 0.042, 0.045), 6), skin)
    if kind == 'farmer': p.add(cyl(0.02, 1.5, 5), 'wood', 0.31, 0, 0.27)
    return p


# ---- The kite: 1 wide, its middle where the two sticks cross. Paper bends back in the wind.
def kite():
    p = Pile(); top, low = 0.52, 0.62; bend = lambda x, y: -0.30 * x * x * 1.6 - 0.05 * y * y
    def half(s, a, b, n, m, colour, y0, y1):
        def at(u, v):
            y = y0 + (y1 - y0) * v; w = 0.5 * (1 - y / top if y > 0 else 1 + y / low); x = s * w * u; return x, y, bend(x, y)
        q = sheet(at, n, m); p.add((q[0], q[1] if (s > 0) else [list(reversed(k)) for k in q[1]]), colour)
    for s, c in ((-1, 'kite1'), (1, 'kite2')):
        half(s, 0, 1, 5, 3, c, -0.49, 0.0); half(s, 0, 1, 5, 3, c, 0.0, 0.40); half(s, 0, 1, 3, 1, 'kitecap', 0.40, 0.5199); half(s, 0, 1, 3, 1, 'kitecap', -0.6199, -0.49)
    p.add(tube([(0, y, bend(0, y) + 0.006) for y in np.linspace(-0.61, 0.51, 6)], 0.006, 4), 'line').add(tube([(x, 0.02 - x * x * 0.36, bend(x, 0) + 0.006) for x in np.linspace(-0.44, 0.44, 9)], 0.006, 4), 'line')
    p.soft = {i: np.array((v[0] * 0.8, 0.25, 0.9)) for i, v in enumerate(p.points)}
    return p


def bow(colour): return Pile().add((np.array([(0, 0, 0), (-0.5, 0.28, 0.05), (-0.5, -0.28, 0.05), (0.5, 0.28, 0.05), (0.5, -0.28, 0.05)]), [[0, 1, 2], [0, 4, 3]]), colour)


def spool():
    p = Pile().add(cyl(0.05, 1.1, 6), 'wood', -0.55, 0, 0, rz=-90)
    for x in (-0.26, 0.22): p.add(cyl(0.20, 0.05, 12), 'line', x, 0, 0, rz=-90)
    return p.add(cyl(0.15, 0.44, 12), 'marigold', -0.22, 0, 0, rz=-90)


REPEAT = dict(neem=neem, banyan=banyan, asopalav=asopalav, palm=palm, bush=bush, rose=rose, far=far, banana=banana, wheat=wheat, crop=crop, tuft=tuft, bloom=bloom)
MOVE = dict(farround=lambda: far(True), busbody=busbody, wheel=wheel, buffalo=buffalo, buffalohead=buffalohead, duck=duck, hen=hen, bird=bird, cloud=cloud, kite=kite, bow1=lambda: bow('kitecap'), bow2=lambda: bow('green'), spool=spool, teacher=lambda: person('teacher'), farmer=lambda: person('farmer'), girl=lambda: person('girl'))
WIND = {**{k: sway for k in ('neem', 'banyan', 'asopalav', 'palm', 'far', 'farround')}, **{k: lambda p: min(max(p[1], 0), 1) * 0.35 for k in ('bush', 'rose', 'banana')}, **{k: lambda p: min(max(p[1] * 1.3, 0), 1) * 0.5 for k in ('wheat', 'crop', 'tuft', 'bloom')}, 'bird': lambda p: min(abs(p[2]) / 0.62, 1)}
