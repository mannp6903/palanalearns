"""The four places of Palana. Each stands with the middle of its front at 0, 0, 0 and goes back to about z = -6. No letters, no signs of any faith or party, no wires."""
import math
import numpy as np
from kit import *

paint('wall', CREAM, '#EBCF9C', bump=0.01); paint('white', WHITE, '#EDE6D4'); paint('dado', '#4FB3C4', '#3AA0B3', bump=0.01); paint('line', PINK, '#A90F52')
paint('tiles', '#D9774A', '#B4552F', 'tiles', bump=0.05); paint('ridge', '#A84E2D', '#8E3F24'); paint('wood', WOOD, '#5E361D', 'planks', bump=0.01); paint('door', '#1F90A8', '#187A90', 'planks', bump=0.012)
paint('stone', '#CDBFA3', '#B3A488', bump=0.02); paint('glass', '#24445C', '#3E6C86'); paint('dark', '#3A2A22'); paint('board', '#23443A', '#2C5145'); paint('pink', PINK, '#D43B7C'); paint('marigold', MARIGOLD, '#F59B14')
paint('red', '#D8402F', '#BC3021'); paint('blue', '#2D6FB7', '#245C9B'); paint('green', FIELD, '#2E9458'); paint('leaf', '#4F9E4A', '#2F7B3C'); paint('metal', '#A9B7C0', '#8D9CA6'); paint('clay', CLAY, '#A24C28', bump=0.004)


def slope(w, y0, z0, y1, z1, thick=0.14, over=0.0):
    """One side of a tiled roof, from the eaves (y0, z0) up to the ridge (y1, z1). Patterns run along x and up the slope. It has an underside too: one can look under it from the side."""
    x = w / 2 + over; n = np.array([0, z0 - z1, y1 - y0]); n = n / np.linalg.norm(n) * thick
    n = n if n[1] > 0 else -n
    a = [(-x, y0, z0), (x, y0, z0), (x, y1, z1), (-x, y1, z1)]
    return np.array([np.array(q) + n for q in a] + [np.array(q) for q in a]), [[0, 1, 2, 3], [4, 5, 1, 0], [5, 6, 2, 1], [7, 4, 0, 3], [7, 6, 5, 4]] if z0 > z1 else [[3, 2, 1, 0], [0, 1, 5, 4], [1, 2, 6, 5], [3, 0, 4, 7], [4, 5, 6, 7]]


def side(x, outline, thick=0.12):
    """A wall across, given by points of (z, y)."""
    v, f = prism([(z, y) for z, y in outline], thick); return np.stack([v[:, 2] + x, v[:, 1], v[:, 0]], 1), [list(reversed(q)) for q in f]


def window(p, x, y, z, w=0.8, h=0.85, shut='door'):
    p.add(box(w + 0.18, h + 0.18, 0.10), 'white', x, y - 0.09, z + 0.03).add(box(w, h, 0.06), 'glass', x, y, z + 0.07)
    for k in (-1, 1): p.add(box(w * 0.44, h + 0.04, 0.05), shut, x + k * (w * 0.72), y - 0.02, z + 0.10, ry=k * 24)
    for k in (-1, 0, 1): p.add(box(0.045, h, 0.04), 'white', x + k * w * 0.27, y, z + 0.10)
    return p.add(box(w + 0.3, 0.08, 0.24), 'white', x, y - 0.14, z + 0.08)


def flowers(p, x, z, n=5, colour='marigold', w=1.1):
    p.add(box(w, 0.26, 0.4, 0.05), 'clay', x, 0, z).add(box(w - 0.12, 0.05, 0.3), 'dark', x, 0.25, z)
    for i in range(n):
        q = x + (i / (n - 1) - 0.5) * (w - 0.24); h = 0.40 + 0.09 * math.sin(i * 2.3)
        p.add(ball(0.12, 5, 3), 'leaf', q, h - 0.1, z).add(ball(0.10, 6, 4), colour, q + 0.02, h + 0.06, z + 0.05)
    return p


def school():
    p = Pile()
    p.add(box(7.5, 0.32, 4.4, 0.05), 'stone', 0, 0, -2.75).add(box(2.4, 0.16, 0.6), 'stone', 0, 0, -0.3).add(box(2.0, 0.32, 0.5), 'stone', 0, 0, -0.45)
    y = 0.32
    p.add(box(7.0, 2.35, 2.5), 'wall', 0, y, -3.55).add(box(7.04, 0.78, 2.54), 'dado', 0, y, -3.55).add(box(7.07, 0.09, 2.57), 'line', 0, y + 0.78, -3.55)
    front = -2.28
    for x in (-2.75, -1.35, 1.35, 2.75): window(p, x, y + 0.98, front)
    p.add(box(1.25, 1.95, 0.12), 'white', 0, y, front + 0.02).add(box(1.02, 1.82, 0.10), 'door', 0, y, front + 0.06).add(box(0.05, 1.82, 0.05), 'dark', 0, y, front + 0.12)
    # The open walk in front of the classes, with pillars
    for x in (-3.3, -2.05, -0.98, 0.98, 2.05, 3.3):
        p.add(box(0.34, 0.5, 0.34, 0.03), 'dado', x, y, -0.95).add(box(0.24, 1.6, 0.24, 0.03), 'white', x, y + 0.5, -0.95).add(box(0.36, 0.12, 0.36), 'white', x, y + 2.02, -0.95)
    p.add(box(7.0, 0.22, 0.26), 'line', 0, y + 2.12, -0.95)
    p.add(slope(7.3, y + 2.18, -0.55, y + 3.75, -3.35, over=0.1), 'tiles').add(slope(7.3, y + 2.18, -5.3, y + 3.75, -3.35, over=0.1), 'tiles')
    p.add(tube([(-3.85, y + 3.86, -3.35), (3.85, y + 3.86, -3.35)], 0.13, 6), 'ridge')
    for s in (-1, 1): p.add(side(s * 3.44, [(-2.3, y + 2.3), (-4.8, y + 2.3), (-4.8, y + 2.52), (-3.35, y + 3.7), (-2.3, y + 2.86)]), 'wall')
    # The gate roof in the middle
    p.add(prism([(-1.42, 0), (1.42, 0), (0, 1.28)], 0.16), 'wall', 0, y + 2.3, -0.62).add(prism([(-1.16, 0.12), (1.16, 0.12), (0, 1.12)], 0.06), 'pink', 0, y + 2.3, -0.52)
    p.add(cyl(0.34, 0.08, 14), 'white', 0, y + 2.72, -0.52, rx=90).add(cyl(0.22, 0.05, 12), 'marigold', 0, y + 2.72, -0.42, rx=90)
    for s in (-1, 1):
        a = math.degrees(math.atan2(1.42, 1.62)); p.add(box(2.28, 0.13, 2.5), 'tiles_small', s * 0.80, y + 2.98 - 0.0, -1.6, rz=-s * a)
    # Bell, blackboard, flower boxes
    p.add(lathe([(0.17, 0), (0.15, 0.1), (0.10, 0.22), (0.03, 0.27)], 8), 'marigold', 0.98, y + 1.45, -0.74)
    p.add(box(1.0, 0.62, 0.06), 'wood', -2.05, y + 1.02, -2.05).add(box(0.88, 0.5, 0.06), 'board', -2.05, y + 1.08, -2.02)
    flowers(p, -2.65, -0.25); flowers(p, 2.65, -0.25)
    return p


paint('tiles_small', '#CF6B40', '#AC4F2B', 'tiles', 1.25, bump=0.04)


paint('ochre', '#F2BE72', '#E3A552', bump=0.012); paint('geru', '#B5472E', '#A03C26', bump=0.01); paint('mud', '#D9A877', '#C59261', bump=0.02); paint('straw', '#E8C368', '#CFA345', 'straw', bump=0.05)
paint('cot', '#F1E3BF', '#D9C594', 'straw', 0.7, bump=0.01); paint('quilt', PINK, MARIGOLD, 'planks', 1.6); paint('brass', '#E0A63A', '#C98F2A'); paint('mango', '#FFC23D', '#F2A51F'); paint('awning', '#FBF7EC', '#2D8FC4', 'planks', 0.9)
paint('pad', '#3F9B57', '#2E8449'); paint('lotus', '#F48FB8', '#EE6FA3'); paint('reed', '#6DA84F', '#4B8A3E'); paint('concrete', '#D8D2C4', '#C5BEAE', bump=0.01); paint('bench', '#2D8FC4', '#2379AB')


def post(p, x, y, z, h, colour='wood'):
    """A turned wooden post, as on old houses in Gujarat."""
    return p.add(box(0.26, 0.2, 0.26), 'stone', x, y, z).add(lathe([(0.09, 0.2), (0.12, 0.32), (0.07, 0.42), (0.075, h * 0.62), (0.12, h * 0.70), (0.07, h * 0.78), (0.08, h - 0.16)], 7, False), colour, x, y, z).add(box(0.42, 0.16, 0.2), colour, x, y + h - 0.16, z)


def pot(p, x, y, z, s=1.0, colour='clay'):
    return p.add(lathe([(0.10, 0), (0.24, 0.10), (0.29, 0.24), (0.22, 0.38), (0.11, 0.44), (0.15, 0.50)], 9, True), colour, x, y, z, grow=s)


def home():
    p = Pile(); y = 0.38
    p.add(box(6.0, y, 4.6, 0.08), 'mud', 0, 0, -2.9).add(box(1.6, 0.19, 0.5, 0.04), 'mud', -0.2, 0, -0.42)
    p.add(box(5.0, 2.2, 2.4), 'ochre', 0, y, -3.8).add(box(5.05, 0.62, 2.45), 'geru', 0, y, -3.8)
    f = -2.59
    for i in range(17): # a row of white dots over the red band
        x = -2.36 + i * 0.295
        if abs(x + 0.2) > 0.62: p.add(cyl(0.055, 0.03, 6), 'white', x, y + 0.72, f, rx=90)
    p.add(box(1.28, 1.86, 0.12), 'geru', -0.2, y, f).add(box(1.0, 1.7, 0.1), 'door', -0.2, y, f + 0.05).add(box(0.05, 1.7, 0.04), 'dark', -0.2, y, f + 0.11)
    for x in (-1.72, 1.42): window(p, x, y + 0.98, f, 0.72, 0.72, 'door')
    for x in (-2.7, -1.15, 0.78, 2.7): post(p, x, y, -0.95, 1.82)
    p.add(box(5.7, 0.14, 0.18), 'wood', 0, y + 1.82, -0.95)
    p.add(slope(5.9, y + 1.86, -0.55, y + 2.55, -2.62, 0.11), 'tiles')
    p.add(slope(5.5, y + 2.3, -2.3, y + 3.55, -3.85, over=0.1), 'tiles').add(slope(5.5, y + 2.3, -5.4, y + 3.55, -3.85, over=0.1), 'tiles').add(tube([(-2.95, y + 3.65, -3.85), (2.95, y + 3.65, -3.85)], 0.12, 6), 'ridge')
    for s in (-1, 1): p.add(side(s * 2.44, [(-2.6, y + 2.1), (-5.0, y + 2.1), (-5.0, y + 2.55), (-3.85, y + 3.46), (-2.6, y + 2.48)]), 'ochre')
    # Water pots on their stand, a cot with a quilt, a heap of straw
    p.add(box(1.25, 0.5, 0.42, 0.03), 'wood', -2.0, y, -2.2)
    for x, s, c in ((-2.38, 1, 'clay'), (-1.95, 1.05, 'clay'), (-1.55, 0.8, 'brass')): pot(p, x, y + 0.5, -2.2, s, c)
    pot(p, -2.75, 0, -0.05, 1.15)
    for x in (1.02, 2.5):
        for z in (-1.95, -1.32): p.add(cyl(0.055, 0.46, 6), 'wood', x, y, z)
    p.add(box(1.62, 0.09, 0.78, 0.02), 'wood', 1.76, y + 0.36, -1.63).add(box(1.46, 0.05, 0.62), 'cot', 1.76, y + 0.43, -1.63).add(box(0.62, 0.13, 0.66, 0.05), 'quilt', 1.36, y + 0.46, -1.63).add(box(0.36, 0.15, 0.5, 0.06), 'white', 2.25, y + 0.46, -1.63)
    p.add(lathe([(0.95, 0), (1.05, 0.5), (0.85, 1.15), (0.42, 1.62), (0.05, 1.85)], 10, False), 'straw', 3.55, 0, -3.2).add(cyl(0.05, 0.5, 5), 'wood', 3.55, 1.7, -3.2)
    return p


def dairy():
    """The milk dairy: white, blue shutters, cans of milk and a bicycle with two cans."""
    p = Pile()
    p.add(box(3.5, 0.24, 3.0, 0.04), 'concrete', 0, 0, -1.35).add(box(3.0, 2.05, 2.1), 'white', 0, 0.24, -1.6).add(box(3.04, 0.55, 2.14), 'bench', 0, 0.24, -1.6).add(box(3.4, 0.18, 2.6, 0.03), 'concrete', 0, 2.29, -1.55).add(box(3.1, 0.22, 2.2), 'bench', 0, 2.47, -1.6)
    p.add(box(1.0, 1.7, 0.1), 'bench', -0.75, 0.24, -0.54).add(box(0.82, 1.6, 0.1), 'glass', -0.75, 0.24, -0.5)
    p.add(box(1.15, 0.8, 0.1), 'glass', 0.72, 1.02, -0.53).add(box(1.35, 0.1, 0.42), 'white', 0.72, 0.92, -0.4)
    p.add(box(3.1, 0.06, 0.95), 'awning', 0, 1.98, -0.14, rx=18)
    # The sign: a white can on blue, no letters
    p.add(cyl(0.36, 0.09, 16), 'bench', 0.72, 2.95, -0.62, rx=90).add(lathe([(0.13, 0), (0.13, 0.22), (0.07, 0.30), (0.09, 0.36)], 8), 'white', 0.72, 2.78, -0.50, grow=(1, 1, 0.3))
    for x, z, s in ((-1.75, -0.1, 1), (-1.42, 0.25, 0.9), (1.72, 0.05, 1)): can(p, x, 0, z, s)
    return p


def can(p, x, y, z, s=1.0):
    return p.add(lathe([(0.18, 0), (0.19, 0.42), (0.11, 0.54), (0.11, 0.62), (0.14, 0.64), (0.14, 0.70)], 9), 'metal', x, y, z, grow=s)


def lake():
    """Steps, lotus, reeds and the dairy. The water and the hollow in the ground come from village.py, the trees from things.py."""
    p = Pile(); p.put(dairy(), 2.15, 0, -4.7, ry=-9, grow=0.92)
    for i in range(3): p.add(box(2.1 - i * 0.12, 0.16, 0.42, 0.02), 'stone', 0.1, -0.04 - i * 0.13, -0.42 - i * 0.36)
    for s in (-1, 1): p.add(box(0.26, 0.42, 1.25, 0.04), 'white', 0.1 + s * 1.2, -0.12, -0.72).add(ball(0.17, 8, 5), 'line', 0.1 + s * 1.2, 0.42, -0.3)
    # A round seat of earth under the big tree
    p.add(lathe([(1.18, 0), (1.18, 0.34), (1.08, 0.42), (0.2, 0.44)], 16, False), 'geru', -2.35, 0, -4.2).add(lathe([(1.2, 0.30), (1.2, 0.38)], 16, False), 'white', -2.35, 0, -4.2)
    rng = np.random.default_rng(4)
    for x, z, s in ((-1.5, -1.95, 1), (-1.05, -2.35, 0.8), (-1.95, -2.4, 0.7), (1.7, -1.75, 0.9), (2.05, -2.1, 0.7)):
        p.add(cyl(0.30, 0.02, 9), 'pad', x, -0.17, z, grow=s)
    for x, z in ((-1.42, -2.0), (1.76, -1.8)):
        for ring, tilt, n in ((0.0, 34, 6), (0.0, 62, 6)):
            for i in range(n): p.add((np.array([(0, 0, 0), (0.07, 0.14, 0.02), (0, 0.27, 0), (-0.07, 0.14, 0.02)]), [[0, 1, 2, 3]]), 'lotus', x, -0.13, z, rx=tilt, ry=i * 60 + tilt)
        p.add(ball(0.05, 6, 4), 'marigold', x, -0.08, z)
    for x, z in ((3.15, -1.5), (3.3, -1.9), (-2.95, -1.75), (3.0, -2.2)):
        for i in range(6):
            a, h = rng.uniform(0, 6.3), rng.uniform(0.6, 1.05); p.add(tube([(0, 0, 0), (0.05 * math.cos(a), h * 0.6, 0.05 * math.sin(a)), (0.22 * math.cos(a), h, 0.22 * math.sin(a))], (0.035, 0.028, 0.004), 3, False), 'reed', x + 0.13 * math.cos(a), -0.1, z + 0.13 * math.sin(a))
    return p


def bus():
    """The bus stand: a roof on pillars, a bench, a sign with a picture of a bus, a water pot for travellers."""
    p = Pile()
    p.add(box(5.0, 0.2, 2.3, 0.04), 'concrete', -0.2, 0, -1.75)
    for x in (-2.35, 1.95): p.add(box(0.26, 2.45, 0.26, 0.03), 'white', x, 0.2, -2.55).add(box(0.2, 2.15, 0.2, 0.03), 'white', x, 0.2, -1.0).add(box(0.3, 0.5, 0.3), 'pink', x, 0.2, -2.55).add(box(0.24, 0.5, 0.24), 'pink', x, 0.2, -1.0)
    p.add(box(4.3, 1.5, 0.12), 'wall', -0.2, 0.55, -2.6).add(box(4.32, 0.5, 0.14), 'dado', -0.2, 0.4, -2.6).add(box(4.34, 0.07, 0.16), 'line', -0.2, 0.9, -2.6)
    p.add(box(5.3, 0.16, 2.6, 0.04), 'pink', -0.2, 2.52, -1.75, rx=6).add(box(5.36, 0.07, 2.66), 'white', -0.2, 2.47, -1.75, rx=6)
    p.add(box(3.3, 0.1, 0.62, 0.02), 'bench', -0.2, 0.66, -2.1).add(box(3.3, 0.42, 0.08, 0.02), 'bench', -0.2, 0.92, -2.42, rx=-8)
    for x in (-1.5, 1.1): p.add(box(0.12, 0.48, 0.5), 'metal', x, 0.2, -2.1)
    # Sign: a white bus on a blue round plate
    p.add(cyl(0.055, 2.75, 7), 'metal', 2.85, 0, -0.95).add(cyl(0.48, 0.07, 18), 'bench', 2.85, 2.95, -0.9, rx=90)
    p.add(box(0.56, 0.34, 0.05), 'white', 2.85, 2.80, -0.80).add(box(0.46, 0.13, 0.05), 'bench', 2.85, 2.95, -0.78)
    for x in (-0.16, 0.16): p.add(cyl(0.07, 0.05, 8), 'white', 2.85 + x, 2.78, -0.80, rx=90)
    p.add(box(0.6, 0.62, 0.5, 0.03), 'stone', -2.75, 0, -0.55); pot(p, -2.75, 0.62, -0.55, 1.15)
    flowers(p, 0.9, -0.62, 5, 'lotus')
    return p
