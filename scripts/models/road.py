"""The places on the road to the world (Stages 4 to 8): a science house, a computer house, a workshop, a robot house, and the world.
Only pictures for the top of the stage pages, so no triangles are counted. The same light, colours and trees as in the village.

    python scripts/models/road.py [quick] [name…]     writes public/village/place-NAME-phone.webp and place-NAME-wide.webp     (quick: small and rough, to look at)
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
from PIL import Image
from kit import *
import kit, land, lesson, things
from places import flowers, pot, slope, side, window

kit.HAZE[:] = (30, 80, 0.34, '#CCE8F2'); quick = 'quick' in sys.argv; samples = 12 if quick else 40
paint('sea', '#3FA7D6', '#2F8FC4', bump=0.004, mix=0.3); paint('coast', '#5DB45A', '#8CC35C', 'leafy', 1.2, 0.02, 0.5); paint('sand', '#E9CF8F', '#D9B871'); paint('ice', '#F4FAFC', '#E3EFF5')
paint('path', '#DDB57C', '#C99D62', bump=0.02, scale=1.4); paint('lab', '#FFE9C2', '#F3D7A2', bump=0.01); paint('cool', '#DCEBF5', '#C7DDEB', bump=0.006); paint('teal', LAKE, '#0A5D70'); paint('sheetmetal', '#93A9BA', '#7D93A5', 'planks', 0.7, bump=0.03)
paint('juice', '#4BAE62', '#67C47A'); paint('jar', '#E3F5FC', '#D3ECF7', 'clear'); paint('screenblue', '#6CC4DC', '#8AD3E6'); paint('screengreen', '#4BAE62', '#67C47A'); paint('screendark', INK, '#1D3560'); paint('key', '#FBF7EC', '#E9E3D2'); paint('gold2', MARIGOLD, '#F59B14')


def ring(r, thick, n=40, m=8):
    """A ring that lies flat."""
    return lathe([(r + thick * math.cos(a), thick * math.sin(a)) for a in np.linspace(math.pi, -math.pi, m + 1)], n, False)


def gear(r, teeth, d):
    p = []
    for i in range(teeth):
        a = 2 * math.pi * i / teeth; w = math.pi / teeth
        p += [(math.cos(a + k * w) * q, math.sin(a + k * w) * q) for k, q in ((-0.62, r), (-0.38, r * 1.2), (0.38, r * 1.2), (0.62, r))]
    return prism(p, d)


def flask(p, x, y, z, s=1.0):
    """A round glass with green water and bubbles. The glass begins above the water, so the water can be seen."""
    q = Pile().add(lathe([(0.55, 0), (0.98, 0.10), (1.05, 0.28), (0.72, 1.02), (0, 1.02)], 22), 'juice').add(lathe([(0.80, 0.98), (0.62, 1.32), (0.36, 1.86), (0.34, 2.36)], 22, False), 'jar').add(lathe([(0.34, 0), (0.44, 0.04), (0.44, 0.14), (0.34, 0.18)], 20), 'jar', 0, 2.32, 0)
    for a, h, r in ((60, 0.42, 0.12), (100, 0.72, 0.09), (84, 0.30, 0.08), (120, 0.36, 0.1), (74, 0.86, 0.06)):
        t = math.radians(a); w = 1.05 - max(h - 0.28, 0) * 0.45; q.add(ball(r, 10, 7), 'white', math.cos(t) * w, h, math.sin(t) * w)
    for a, h, r in ((40, 3.0, 0.13), (200, 3.4, 0.09), (110, 3.75, 0.15)): q.add(ball(r, 12, 8), 'juice', 0.16 * math.cos(a), h, 0.1 * math.sin(a))
    return p.put(q, x, y, z, grow=s)


def model(p, name, x, y, z, ry=0, s=1.0, leave=()):
    """One of the things children turn in the lessons (lesson.py), standing here."""
    for part, (pile, at) in lesson.MODELS[name]().items():
        if part in leave: continue
        q = Pile().put(pile, *at); p.put(q, x, y, z, ry, s)
    return p


def base(p, w, d, front=0.0):
    return p.add(box(w, 0.32, d, 0.05), 'stone', 0, 0, front - d / 2).add(box(2.2, 0.16, 0.55, 0.03), 'stone', 0, 0, front + 0.22)


def door(p, x, y, z, colour='door', w=1.1, h=1.95):
    return p.add(box(w + 0.24, h + 0.13, 0.12), 'white', x, y, z).add(box(w, h, 0.12), colour, x, y, z + 0.04).add(box(0.05, h, 0.05), 'dark', x, y, z + 0.11).add(ball(0.05, 8, 5), 'gold2', x + 0.14, y + h * 0.48, z + 0.14)


def lab():
    p = base(Pile(), 7.0, 4.6, -0.4); y = 0.32
    p.add(box(6.0, 2.5, 3.2), 'lab', 0, y, -2.9).add(box(6.04, 0.7, 3.24), 'pink', 0, y, -2.9).add(box(6.07, 0.08, 3.27), 'white', 0, y + 0.7, -2.9); f = -1.27
    door(p, 0, y, f); [window(p, x, y + 1.05, f, 0.95, 0.95) for x in (-1.95, 1.95)]
    p.add(prism([(-3.0, 0), (3.0, 0), (0, 1.75)], 3.2), 'lab', 0, y + 2.5, -2.9)
    a = math.degrees(math.atan2(1.75, 3.0))
    for s in (-1, 1): p.add(box(3.85, 0.16, 3.9), 'tiles_small', s * 1.62, y + 3.22, -2.85, rz=-s * a)
    p.add(tube([(0, y + 4.36, -4.8), (0, y + 4.36, -0.88)], 0.14, 10), 'ridge').add(ball(0.17, 12, 8), 'ridge', 0, y + 4.36, -0.88)
    # In the gable a sun and its rays: light is science too
    p.add(cyl(0.34, 0.08, 20), 'gold2', 0, y + 3.22, f - 0.02, rx=90)
    for i in range(10): t = i * math.pi / 5; p.add(ball(0.06, 8, 5), 'gold2', 0.52 * math.sin(t), y + 3.22 + 0.52 * math.cos(t), f + 0.02)
    p.add(lathe([(1.0, 0), (1.0, 0.5), (0.9, 0.6), (0, 0.6)], 26, False), 'stone', 4.85, 0, -0.9); flask(p, 4.85, 0.6, -0.9, 0.95)
    # A bench with the boat in its bowl of water, and a glass to look through
    p.add(box(2.1, 0.1, 0.8, 0.02), 'wood', -4.65, 0.72, -0.4); [p.add(box(0.12, 0.74, 0.12), 'wood', -4.65 + u, 0, -0.4 + v) for u in (-0.9, 0.9) for v in (-0.28, 0.28)]
    model(p, 'vahan', -4.75, 0.82, -0.4, 20, 0.62); flowers(p, -2.0, -0.05); flowers(p, 2.0, -0.05)
    return p


def computers():
    p = base(Pile(), 7.6, 4.6, -0.4); y = 0.32
    p.add(box(6.8, 2.75, 3.3), 'cool', 0, y, -2.95).add(box(6.84, 0.6, 3.34), 'bench', 0, y, -2.95).add(box(7.5, 0.24, 4.2, 0.06), 'teal', 0, y + 2.75, -2.75).add(box(7.0, 0.42, 3.4), 'cool', 0, y + 2.95, -2.95).add(box(7.1, 0.1, 3.5), 'white', 0, y + 3.36, -2.95); f = -1.27
    door(p, 0, y, f, 'bench', 1.2)
    for s, c in ((-1, 'screenblue'), (1, 'screengreen')): # windows like screens: hills and a sun, blocks of a game
        x = s * 2.1; p.add(box(1.95, 1.42, 0.14, 0.04), 'screendark', x, y + 0.86, f).add(box(1.7, 1.17, 0.12), c, x, y + 0.99, f + 0.04)
    p.add(cyl(0.17, 0.05, 16), 'gold2', -2.6, y + 1.85, f + 0.1, rx=90).add(prism([(-0.8, 0), (0.8, 0), (0.8, 0.28), (0.36, 0.5), (0, 0.24), (-0.4, 0.4), (-0.8, 0.2)], 0.05), 'juice', -2.1, y + 1.03, f + 0.12)
    for i, (u, v, c) in enumerate(((-0.55, 0.0, 'gold2'), (-0.25, 0.0, 'gold2'), (0.05, 0.0, 'pink'), (0.05, 0.3, 'pink'), (0.35, 0.0, 'white'), (0.35, 0.3, 'white'), (0.35, 0.6, 'white'))): p.add(box(0.26, 0.26, 0.06, 0.02), c, 2.1 + u, y + 1.06 + v, f + 0.12)
    # Panels that make current from the sun, on the roof
    for x in (-1.9, 0, 1.9): p.add(box(1.7, 0.07, 1.15), 'screendark', x, y + 3.62, -2.6, rx=26).add(box(1.78, 0.05, 1.22), 'white', x, y + 3.59, -2.61, rx=26)
    model(p, 'computer', 5.1, 0, -0.5, -20, 1.25)
    flowers(p, -2.1, -0.05); flowers(p, 2.1, -0.05)
    return p


def workshop():
    p = base(Pile(), 8.0, 4.8, -0.4); y = 0.32; f = -1.27
    p.add(box(7.2, 2.6, 3.5), 'ochre', 0, y, -3.05).add(box(7.24, 0.6, 3.54), 'geru', 0, y, -3.05)
    # Saw-tooth roof with windows to the sky
    for i in range(4):
        x = -3.6 + i * 1.8
        for z in (-1.32, -4.76): p.add(prism([(x, 0), (x + 1.8, 0), (x + 0.04, 0.95)], 0.12), 'ochre', 0, y + 2.6, z)
        l = math.hypot(1.8, 0.95); p.add(box(l + 0.2, 0.12, 4.1), 'sheetmetal', x + 0.95, y + 3.03, -3.05, rz=-math.degrees(math.atan2(0.95, 1.8))); p.add(box(0.06, 0.72, 3.3), 'glass', x + 0.01, y + 2.72, -3.05)
    # A wide open door: inside are a work table and shelves
    p.add(box(3.0, 2.15, 0.1), 'dark', 0, y, f - 0.02).add(box(3.3, 0.16, 0.22), 'wood', 0, y + 2.12, f + 0.05)
    for s in (-1, 1): p.add(box(0.16, 2.12, 0.22), 'wood', s * 1.57, y, f + 0.05).add(box(1.5, 2.05, 0.1), 'door', s * 2.25, y, f + 0.42, ry=-s * 28).add(box(1.3, 0.12, 0.05), 'white', s * 2.25, y + 0.5, f + 0.5, ry=-s * 28).add(box(1.3, 0.12, 0.05), 'white', s * 2.25, y + 1.45, f + 0.5, ry=-s * 28)
    p.add(box(2.1, 0.1, 0.7), 'wood', 0, y + 0.78, f + 0.32); [p.add(box(0.12, 0.78, 0.12), 'wood', s * 0.92, y, f + 0.32) for s in (-1, 1)]
    for x, c in ((-0.7, 'pink'), (-0.38, 'gold2'), (-0.54, 'teal')): p.add(box(0.28, 0.28, 0.28, 0.03), c, x, y + (0.88 if c != 'teal' else 1.16), f + 0.32)
    p.add(gear(0.24, 9, 0.1), 'metal', 0.35, y + 1.14, f + 0.3, ry=14).add(ball(0.17, 14, 9), 'red', 0.8, y + 1.05, f + 0.35)
    # Three wheels with teeth, turning each other
    for x, h, r, n, c, turn in ((4.55, 1.55, 0.95, 13, 'teal', 0), (5.75, 2.55, 0.52, 8, 'gold2', 14), (5.95, 0.98, 0.6, 9, 'pink', 8)):
        g = Pile().add(gear(r, n, 0.26), c, rz=turn).add(cyl(r * 0.62, 0.3, 26), 'white', 0, 0, -0.15, rx=90).add(cyl(r * 0.24, 0.36, 18), c, 0, 0, -0.18, rx=90); p.put(g, x, h, -0.9)
    p.add(box(0.2, 2.5, 0.2), 'wood', 4.55, 0, -1.2).add(box(0.18, 2.9, 0.18), 'wood', 5.85, 0, -1.2).add(box(1.9, 0.16, 0.16), 'wood', 5.2, 0.5, -1.2)
    model(p, 'bhamardo', -4.7, 0.0, 0.1, 0, 1.35); model(p, 'bhamardo', -5.75, 0.0, -0.75, 40, 0.8)
    return p


def robots():
    p = Pile(); y = 0.32
    p.add(lathe([(4.0, 0), (4.0, 0.26), (3.92, 0.32), (0, 0.32)], 44, False), 'stone', 0, 0, -3.1, grow=(1, 1, 0.8)).add(box(2.2, 0.16, 0.6, 0.03), 'stone', 0, 0, 0.18)
    dome = [(3.15, 0), (3.15, 1.1)] + [(3.15 * math.cos(a), 1.1 + 2.35 * math.sin(a)) for a in np.linspace(0.12, math.pi / 2 - 0.08, 9)] + [(0, 3.45)]
    p.add(lathe(dome, 48, False), 'cool', 0, y, -3.1, grow=(1, 1, 0.8)).add(lathe([(3.2, 0), (3.2, 0.55), (3.15, 0.55)], 48, False), 'teal', 0, y, -3.1, grow=(1, 1, 0.8)).add(lathe([(3.17, 1.02), (3.23, 1.08), (3.17, 1.14)], 48, False), 'gold2', 0, y, -3.1, grow=(1, 1, 0.8))
    # Door like a mouth, two round windows like eyes, a lamp on top: a friendly face
    p.add(prism([(-0.72, 0), (0.72, 0), (0.72, 1.15)] + [(0.72 * math.cos(a), 1.15 + 0.55 * math.sin(a)) for a in np.linspace(0.3, math.pi - 0.3, 8)] + [(-0.72, 1.15)], 0.7), 'white', 0, y, -0.72).add(prism([(-0.56, 0), (0.56, 0), (0.56, 1.1)] + [(0.56 * math.cos(a), 1.1 + 0.44 * math.sin(a)) for a in np.linspace(0.3, math.pi - 0.3, 8)] + [(-0.56, 1.1)], 0.72), 'teal', 0, y, -0.68).add(ball(0.06, 8, 5), 'gold2', 0.34, y + 0.85, -0.28)
    for s in (-1, 1):
        q = Pile().add(cyl(0.60, 0.30, 32), 'white', rx=90).add(cyl(0.46, 0.34, 32), 'screenblue', rx=90).add(cyl(0.22, 0.37, 24), 'screendark', 0.0, 0, 0, rx=90).add(ball(0.08, 12, 8), 'white', 0.08, 0.09, 0.37); p.put(q, s * 1.38, y + 2.02, -1.32, s * 22)
    p.add(cyl(0.07, 0.75, 10), 'metal', 0, y + 3.4, -3.1).add(ball(0.24, 18, 12), 'pink', 0, y + 4.25, -3.1)
    for s in (-1, 1): p.add(cyl(0.34, 0.3, 24), 'metal', s * 3.05, y + 1.75, -3.1, rz=-s * 90).add(ball(0.2, 14, 9), 'gold2', s * 3.42, y + 1.75, -3.1)
    model(p, 'robot', 4.75, 0, -0.35, -14, 1.35); model(p, 'robot', -4.55, 0, -0.75, 22, 0.95)
    return p


# Our own simple outlines of the land on the earth (longitude, latitude). Only shapes to recognise, no borders and no names.
LANDS = [
    [(-10, 36), (-6, 43), (-1, 44), (-4, 48), (4, 52), (9, 57), (5, 62), (15, 69), (28, 71), (45, 67), (68, 72), (100, 77), (140, 73), (178, 69), (162, 60), (157, 52), (142, 58), (136, 54), (141, 48), (129, 41), (127, 35), (122, 40), (120, 34), (121, 28), (112, 21), (107, 18), (109, 11), (104, 9), (100, 14), (103, 2), (98, 9), (97, 17), (91, 22), (87, 21), (80, 15), (79, 9), (76, 9), (73, 16), (72, 21), (67, 25), (57, 26), (50, 30), (56, 25), (59, 22), (52, 16), (43, 13), (38, 21), (34, 29), (35, 36), (27, 37), (23, 37), (19, 42), (13, 45), (16, 39), (8, 44), (0, 39)],
    [(-6, 35), (10, 37), (20, 32), (33, 31), (37, 21), (43, 12), (51, 12), (40, -3), (40, -15), (35, -24), (31, -30), (19, -34), (12, -17), (9, 0), (8, 5), (-4, 5), (-13, 9), (-17, 15), (-16, 23), (-9, 31)],
    [(114, -22), (122, -18), (130, -12), (137, -12), (141, -17), (143, -11), (146, -19), (153, -26), (150, -37), (143, -39), (136, -34), (129, -32), (116, -35)],
    [(44, -25), (47, -25), (50, -15), (44, -17)], [(80, 9.6), (82, 7), (80.5, 6)], [(-5, 50), (1, 51), (-2, 57), (-5, 58)], [(131, 31), (135, 34), (141, 37), (144, 44), (140, 41), (136, 36)],
    [(95, 5), (104, -2), (106, -6), (98, 1)], [(109, 1), (117, 6), (118, -1), (114, -4)], [(132, -1), (141, -3), (150, -10), (140, -8)],
    [(-168, 66), (-130, 70), (-95, 72), (-80, 63), (-60, 55), (-66, 45), (-81, 31), (-82, 26), (-90, 30), (-97, 22), (-88, 16), (-80, 8), (-106, 22), (-124, 40), (-130, 55), (-160, 58)],
    [(-78, 8), (-60, 9), (-35, -7), (-40, -22), (-58, -36), (-68, -54), (-74, -45), (-70, -18), (-81, -5)],
]


def inside(lon, lat, poly):
    hit = False
    for (a, b), (c, d) in zip(poly, poly[1:] + poly[:1]):
        if (b > lat) != (d > lat) and lon < (c - a) * (lat - b) / (d - b) + a: hit = not hit
    return hit


def globe(r=2.3, n=300, m=150, middle=68):
    """The earth. India looks at the child. Land stands a little out of the sea."""
    v, f, colours = [], [], []; ground = np.zeros((m + 1, n), bool)
    for j in range(m + 1):
        lat = -90 + 180 * j / m
        for i in range(n):
            lon = (i / n * 360 - 180 + middle + 180) % 360 - 180; ground[j, i] = lat < -72 or any(inside(lon, lat, q) for q in LANDS)
            k = r * (1.018 if ground[j, i] else 1.0); a = math.radians(i / n * 360 - 180); b = math.radians(lat); v.append((k * math.cos(b) * math.sin(a), k * math.sin(b), k * math.cos(b) * math.cos(a)))
    for j in range(m):
        for i in range(n):
            q = [j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i]; f.append(q); land_here = ground[j, i] and ground[j, (i + 1) % n] and ground[j + 1, i]; lat = -90 + 180 * j / m
            colours.append(('ice' if abs(lat) > 71 else 'sand' if (14 < lat < 32 and ((i / n * 360 - 180 + middle) % 360 < 60 or (i / n * 360 - 180 + middle) % 360 > 345)) else 'coast') if land_here else 'sea')
    p = Pile().add((np.array(v), f), 'sea'); p.paint = colours; return p


def world():
    """The way ahead: the earth on its stand, a ring for the way round it, the signpost, and the rocket that is ready."""
    p = Pile(); c = 3.35
    p.add(lathe([(2.5, 0), (2.5, 0.22), (2.3, 0.34), (1.1, 0.42), (0.55, 0.9), (0.5, 1.0)], 44), 'stone', 0, 0, -2.0)
    q = globe(); p.put(q, 0, c, -2.0)
    # The way round the world, with a kite on it
    way = Pile().add(ring(3.05, 0.055, 90), 'pink'); w = np.concatenate(way.v) @ turned(14, 0, -16).T; p.add((w, way.f), 'pink', 0, c, -2.0)
    k = things.kite(); a = math.radians(38); at = np.array([(3.05 * math.cos(a), 0, 3.05 * math.sin(a))]) @ turned(14, 0, -16).T; p.put(k, at[0, 0], c + at[0, 1] + 0.5, -2.0 + at[0, 2], 8, 1.25)
    model(p, 'signpost', -4.6, 0, -0.1, 8, 1.45); model(p, 'yaan', 5.0, 0, -0.9, 0, 1.7)
    return p


HOUSES = dict(lab=lab, computer=computers, workshop=workshop, robot=robots, world=world)
# How high the camera looks, and how much it sees from top to bottom (phone, wide). side: a little from the left or right.
SEEN = dict(lab=(3.05, 21.5, 19.5), computer=(2.9, 21, 19), workshop=(3.0, 22, 19.5), robot=(3.0, 21, 19), world=(3.75, 23, 22))


def shot(name, size):
    phone = size == 'phone'; w, h = (960, 660) if phone else (2400, 700); land.have = {}; s = new_scene(samples); s.render.film_transparent = True; r = np.random.default_rng(len(name))
    if quick: s.render.resolution_percentage = 40
    land.land('lawn', 'lawn', -60, 60, 14, -12); land.land('hill', 'hill', -80, 80, -12, -46)
    # The path comes from the front, a little from the left, up to the door
    def path(u, v): z = 14 - 14.1 * v; x = -3.4 * (max(z, 0) / 14) ** 1.6 + (u - 0.5) * (1.7 + 0.5 * z / 14) * (1 + 0.06 * math.sin(z * 2.1 + u * 5)); return (x, float(land.height(np.array(x), np.array(z))) + 0.035, z)
    make(Pile().add(sheet(path, 8, 60), 'path'), 'path', 180)
    ground = float(land.height(np.array(0.0), np.array(-0.5))); o = make(HOUSES[name](), name, 32); o.location = (0, 0, ground - 0.06)
    for t in land.FAR: land.stand(*t)
    # Big trees behind and beside, wheat at the left, rows of green at the right. Phone pictures are narrow: their trees stand closer.
    near = 8.6 if phone else 11.5
    trees = [('neem', -near, -5.5, 1.05, 20), ('banyan', near + 1.2, -7, 0.95, 60), ('palm', near - 1.2, -9, 1.05, 0), ('palm', near + 0.6, -10.4, 1.15, 130), ('asopalav', -near + 2.6, -9.5, 1.0, 0), ('asopalav', -near + 4.4, -10.5, 1.08, 80), ('bush', -near + 1.8, -3.4, 1.2, 0), ('bush', near - 0.4, -2.6, 1.15, 60), ('rose', -near + 0.6, -1.6, 1.1, 0), ('rose', near - 1.9, -1.4, 1.0, 40)]
    if not phone: trees += [('banyan', -19.5, -7, 1.1, 0), ('neem', 19.5, -6.5, 1.1, 90), ('banana', 15.6, -4.6, 1.1, 0), ('bush', -15.6, -3.0, 1.3, 30), ('bush', 17.4, -2.4, 1.3, 30), ('palm', -23.5, -8.5, 1.1, 0), ('asopalav', 24, -9, 1.1, 0), ('rose', -18.6, -1.6, 1.2, 0), ('neem', -27, -9, 1.0, 0), ('neem', 28, -10, 1.0, 0)]
    for t in trees: land.stand(*t)
    fields = [(-near - 6.5, -near + 0.2, -11.4, -8.4, 'wheat'), (near + 2.4, near + 8.4, -11.8, -9.0, 'crop')]
    for x0, x1, z0, z1, kind in fields:
        for z in np.arange(z0, z1, 0.62):
            for x in np.arange(x0, x1, 0.36): land.stand(kind, x + r.uniform(-0.1, 0.1), z + r.uniform(-0.08, 0.08), r.uniform(1.0, 1.3), r.uniform(0, 360))
    for _ in range(420):
        x, z = r.uniform(-26, 26), r.uniform(-7, 7)
        if abs(x) < 7.2 and z < 0.7 or abs(x + 3.4 * (max(z, 0) / 14) ** 1.6) < 1.5: continue
        land.stand('tuft' if r.random() < 0.82 else 'bloom', x, z, r.uniform(0.9, 1.5), r.uniform(0, 360))
    puff = make(things.cloud(), 'cloud', 180); puff.location = (0, 0, -90)
    for x, y, z, g in ((-8.2, 11.4, -30, 1.35), (7.4, 12.6, -34, 1.2), *(() if phone else ((-27, 12.2, -32, 1.7), (25, 11.2, -30, 1.5)))):
        c = bpy.data.objects.new('cloud', puff.data); bpy.context.collection.objects.link(c); c.location = (x, -z, y); c.scale = (g,) * 3
    high, fov, wide = SEEN[name]; camera((0.9, 3.7, 24), (0.15, high + 0.75 + ground, -1.5), fov if phone else wide, w, h)
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; path_ = f'/tmp/place-{name}-{size}.exr'; s.render.filepath = path_; bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(path_); a = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(a); a = a.reshape(i.size[1], i.size[0], 4)[::-1]; os.remove(path_)
    alpha = np.clip(a[..., 3:], 0, 1); colour = screen(tone(a[..., :3] / np.maximum(alpha, 1e-3))); H, W = alpha.shape[:2]
    # The sky of the village: deep above, nearly white where it meets the trees
    v = np.linspace(0, 1, H)[:, None, None]; stops = [(0, '#8DCEF1'), (0.22, '#C5E9F7'), (0.42, '#F6F6E6'), (1, '#F6F6E6')]
    sky = np.concatenate([np.interp(v, [q for q, _ in stops], [int(c[i:i + 2], 16) / 255 for _, c in stops]) for i in (1, 3, 5)], -1)
    out = np.clip(colour * alpha + sky * (1 - alpha), 0, 1); to = f'public/village/place-{name}-{size}.webp' if not quick else f'{os.environ.get("OUT", "/tmp")}/{name}-{size}.png'
    im = Image.fromarray((out * 255 + 0.5).astype(np.uint8)); im.save(to, **({} if quick else dict(quality=66 if phone else 62, method=6))); print(to, im.size, os.path.getsize(to) // 1000, 'KB')


if __name__ == '__main__':
    for name in [n for n in sys.argv[1:] if n != 'quick'] or HOUSES:
        for size in ('phone', 'wide'): shot(name, size)
