"""The models a child turns with a finger on the lesson cards. Each function gives its parts: name -> (pile, the point where the part turns).
Every part is drawn as if that point were 0, 0, 0. Fronts look at the child (z), feet stand on y = 0. No letters, no signs of any faith or party.

    python scripts/models/lesson.py                writes all files of public/models/
    python scripts/models/lesson.py magar vahan    only these
"""
import math, os, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import numpy as np
from kit import *
import animals, things

OUT = 'public/models'
paint('tan', '#DDA76A', '#CE9350', mix=0.4); paint('tan2', '#D48E46', '#C27C36', mix=0.4); paint('brown', '#84512A', '#6F4220', mix=0.4); paint('milk', '#FFE9C8', '#F8DDB4'); paint('nose', '#1B2540', shine=0.8); paint('tongue', '#D8326F', '#C4125F', shine=0.3); paint('gleam', '#FFFFFF')
paint('croc', '#57B567', '#3E9A50', scale=2.2, mix=0.5, shine=0.12); paint('croc2', '#2C7E42', '#226A36', shine=0.12); paint('belly', '#CDE8A8', '#B8DA92'); paint('mouth', '#C93A5E', '#B02A50'); paint('tooth', '#FFFFFF', '#F4F1E4', shine=0.3)
paint('hull', '#8A5530', '#744422', scale=1.4, mix=0.5, shine=0.2); paint('rim', '#C98F58', '#B87D46', shine=0.15); paint('deckwood', '#D7A46C', '#C48F56', scale=3); paint('sail', '#FFFDF5', '#F3EBD8'); paint('sail2', '#FFE9C2', '#F8DDAE'); paint('flag', PINK, '#A90F52'); paint('port', MARIGOLD, '#F7A90F', shine=0.5); paint('sea', '#58BBD8', '#3FA3C6', scale=1.6, mix=0.5, shine=0.7); paint('foam', '#C9ECF5', '#A9DDEC', scale=2)
paint('ballred', '#E4473B', shine=0.45); paint('ballwhite', '#FFFFFF', shine=0.45); paint('ballgold', MARIGOLD, shine=0.45); paint('ballteal', LAKE, shine=0.45)
paint('duck', '#FFE27A', '#FBD35C', mix=0.4); paint('duck2', '#FFC02E', '#F5AC1C'); paint('bill', '#F58A1F', '#E87814', shine=0.25)
paint('drum', '#DF4536', '#C93527', scale=1.2, mix=0.45, shine=0.3); paint('hoop', '#A9712F', '#925D22', shine=0.2); paint('skinw', '#FFF0D6', '#F6E0BC'); paint('gab', '#1C2A4A', '#14203C'); paint('rope', MARIGOLD, '#F59B14'); paint('stick', '#8A5A34', '#744826', shine=0.15)
paint('toppink', PINK, '#A90F52', shine=0.55); paint('topgold', MARIGOLD, '#F7A90F', shine=0.55); paint('topteal', LAKE, '#095C6D', shine=0.55); paint('topdot', '#FFF6DE', shine=0.4); paint('steel', '#BCC8D2', '#A5B3BF', shine=0.9); paint('knob', '#8A5A34', '#74481F', shine=0.3)
paint('auto', '#1F7F47', '#176B3A', shine=0.4); paint('autotop', '#FFC02E', '#F5AC1C', shine=0.12); paint('seat', '#7A3E22', '#66311A', shine=0.2); paint('rubber', '#252B38', '#1C212C'); paint('hub', '#D5DEE6', '#BCC8D2', shine=0.7); paint('glassy', '#BFE3F2', '#A5D4E8', shine=0.9); paint('lampy', '#FFE9A0', '#FFD55E', shine=0.8); paint('navy', INK, '#0F1E3C', shine=0.35)
paint('rocket', '#F1F5F8', '#DFE7ED', shine=0.5); paint('fin', PINK, '#A90F52', shine=0.5); paint('ringteal', LAKE, '#095C6D', shine=0.6); paint('flame1', '#FFB81C', '#FF9A1C', shine=1); paint('flame2', '#F0492F', '#E4371F', shine=1)
paint('robo', '#C3CFD9', '#B0BECA', shine=0.6); paint('robo2', '#93A5B6', '#8093A5', shine=0.6); paint('face', '#F4F8FF', '#E8EFFA', shine=0.3); paint('chest', '#0E7288', '#0A6072', shine=0.45); paint('panel', '#DCE7F0', '#CDDAE5'); paint('lampred', PINK, shine=0.7); paint('lampgold', MARIGOLD, shine=0.7); paint('lampgreen', FIELD, shine=0.7)
paint('table', '#A56B3C', '#8D5730', scale=2.4, mix=0.5, shine=0.15); paint('keys', '#F4F8FB', '#E6EDF3', shine=0.2); paint('case', '#CFDCE6', '#BCCBD7', shine=0.3); paint('skyglow', '#BFE6F7', '#A9DCF2', shine=1); paint('hillglow', '#5FB26A', '#4BA058', shine=1); paint('hillglow2', '#8CC766', '#79B855', shine=1); paint('sunglow', '#FFC93C', shine=1)
paint('lawn2', '#8CC766', '#74B352', scale=2.4, mix=0.5); paint('soil2', '#B98A56', '#A27545', scale=2); paint('stone2', '#D9CDB4', '#BFB198', scale=2, mix=0.5); paint('bamboo', '#A97843', '#8F6230', scale=2, mix=0.5); paint('sunny2', '#FFC928', '#FFBE1A', shine=1); paint('ray', '#FFB31C', '#FF9F1C', shine=1)
paint('leafgreen', '#4BAE62', '#3C9650', scale=2, mix=0.5, shine=0.15); paint('vein', '#1E7B45'); paint('coin', '#F3B63A', '#E09F22', scale=2, shine=0.85); paint('woodbit', '#D9A066', '#C4874A', scale=3, mix=0.5)
paint('book1', '#0B6E82', '#095C6D', shine=0.25); paint('book2', PINK, '#A90F52', shine=0.25); paint('pages', '#FFF8E8', '#EFE4CB', scale=5, mix=0.5); paint('sheet', '#FFE0A3', '#FFD890'); paint('sheet2', '#F6BE66', '#F0B256')
paint('board1', PINK, '#A90F52', shine=0.2); paint('board2', LAKE, '#095C6D', shine=0.2); paint('board3', FIELD, '#176A3A', shine=0.2)

fine = lambda r=1.0: ball(r, 22, 15)
small = lambda r=1.0: ball(r, 12, 8)
HERE = (0, 0, 0)


def look(p, x, y, z, r=0.075, up=0.35):
    """Two shining eyes."""
    for s in (-1, 1): p.add(ball(r, 14, 10), 'nose', s * x, y, z).add(ball(r * 0.36, 8, 5), 'gleam', s * x + r * 0.3, y + r * 0.42, z + r * 0.78)
    return p


# ---- The puppy, and the grown dog with a collar
def puppy(coat='tan', patch=False, collar=False):
    p = Pile()
    p.add(fine(0.54), coat, 0, 0.62, -0.05, rx=-10, grow=(0.92, 1.12, 0.86)).add(fine(0.40), 'milk', 0, 0.66, 0.16, rx=-8, grow=(0.78, 1.05, 0.72))
    for s in (-1, 1):
        p.add(ball(0.30, 16, 11), coat, s * 0.38, 0.29, 0.05, grow=(0.86, 0.95, 1.1)).add(ball(0.16, 14, 9), coat, s * 0.43, 0.10, 0.34, grow=(0.92, 0.62, 1.45))
        p.add(tube([(s * 0.21, 0.80, 0.26), (s * 0.20, 0.45, 0.40), (s * 0.18, 0.12, 0.43)], (0.15, 0.125, 0.115), 12), coat).add(ball(0.145, 14, 9), 'milk', s * 0.18, 0.09, 0.49, grow=(1, 0.62, 1.2))
    h = Pile(); y = 0.40  # the head turns at the neck
    h.add(fine(0.50), coat, 0, y, 0.02, grow=(1.08, 0.96, 0.98)).add(fine(0.27), 'milk', 0, y - 0.13, 0.36, grow=(1.18, 0.84, 0.92)).add(ball(0.10, 14, 9), 'nose', 0, y - 0.03, 0.60, grow=(1.25, 0.85, 0.8))
    if patch: h.add(ball(0.28, 16, 11), 'brown', 0.21, y + 0.17, 0.27, grow=(1.0, 1.05, 0.82))
    h.add(tube([(0, y - 0.09, 0.615), (0, y - 0.17, 0.625)], 0.014, 6), 'nose').add(tube([(-0.13, y - 0.17, 0.575), (-0.06, y - 0.205, 0.605), (0, y - 0.17, 0.625), (0.06, y - 0.205, 0.605), (0.13, y - 0.17, 0.575)], 0.014, 6), 'nose')
    h.add(ball(0.085, 12, 8), 'tongue', 0, y - 0.29, 0.555, rx=14, grow=(0.86, 1.25, 0.4))
    for s in (-1, 1): h.add(ball(0.27, 16, 12), 'brown', s * 0.535, y - 0.06, -0.02, rz=s * 13, ry=s * 8, grow=(0.36, 1.32, 0.80))
    look(h, 0.205, y + 0.10, 0.44, 0.082)
    t = Pile().add(tube([(0, 0, 0), (0.02, 0.10, -0.16), (0.03, 0.27, -0.24), (0.02, 0.42, -0.20)], (0.085, 0.085, 0.07, 0.045), 12), coat)
    if collar: p.add(lathe([(0.335, 0), (0.365, 0.02), (0.365, 0.08), (0.335, 0.10)], 26, False), 'ballred', 0, 1.02, 0.02, rx=8).add(ball(0.075, 12, 8), 'coin', 0, 0.98, 0.42)
    return dict(body=(p, HERE), head=(h, (0, 1.06, 0.03)), tail=(t, (0, 0.38, -0.44)))


def galudiyu(): return puppy()
def kutro(): return puppy('tan2', True, True)


# ---- The crocodile lies along x, its snout to the left as in the picture
def magar():
    p = Pile(); flat = (1, 0.80, 1)
    p.add(tube([(1.72, 0.66, 0.05), (1.58, 0.50, 0.03), (1.34, 0.40, 0), (1.02, 0.36, 0), (0.66, 0.37, 0), (0.28, 0.40, 0), (-0.12, 0.41, 0), (-0.46, 0.41, 0), (-0.72, 0.41, 0)], (0.015, 0.07, 0.13, 0.20, 0.285, 0.345, 0.35, 0.30, 0.245), 18), 'croc', grow=flat)
    p.add(fine(0.33), 'belly', 0.10, 0.225, 0, grow=(1.75, 0.55, 0.86))
    for i, x in enumerate(np.linspace(-0.46, 1.36, 13)):
        r = float(np.interp(x, [-0.46, -0.1, 0.3, 0.66, 1.02, 1.36], [0.30, 0.35, 0.345, 0.285, 0.20, 0.12])); top = float(np.interp(x, [-0.46, 0.3, 1.02, 1.36], [0.41, 0.40, 0.36, 0.41])) * 0.80 + r * 0.74
        for s in ((-1, 1) if x < 0.75 else (0,)): p.add(lathe([(0.062, 0), (0.0, 0.13)], 6, False), 'croc2', x, top - 0.015 * abs(s), s * r * 0.36, rx=s * 16, rz=-14, grow=(1.25, 1.0 - i * 0.02, 0.8))
    for x, s in ((-0.36, 1), (-0.36, -1), (0.52, 1), (0.52, -1)):
        p.add(tube([(x, 0.30, s * 0.22), (x - 0.03, 0.22, s * 0.40), (x - 0.02, 0.08, s * 0.42)], (0.13, 0.11, 0.085), 12), 'croc').add(ball(0.12, 12, 7), 'croc', x - 0.07, 0.055, s * 0.44, grow=(1.4, 0.46, 1.0))
        for d in (-1, 0, 1): p.add(lathe([(0.026, 0), (0, 0.075)], 6, False), 'tooth', x - 0.21, 0.045, s * 0.44 + d * 0.06, rz=96)
    # Lower jaw, with teeth that stand up
    p.add(tube([(-0.60, 0.33, 0), (-0.95, 0.27, 0), (-1.30, 0.245, 0), (-1.52, 0.25, 0)], (0.225, 0.19, 0.15, 0.10), 16), 'croc', grow=(1, 0.72, 1)).add(sheet(lambda u, v: (-0.70 - 0.80 * u, 0.298 - 0.045 * u, (v - 0.5) * 2 * (0.185 - 0.09 * u)), 8, 4), 'mouth')
    p.f[-32:] = [list(reversed(q)) for q in p.f[-32:]]
    for i in range(5):
        x = -0.86 - i * 0.145
        for s in (-1, 1): p.add(lathe([(0.027, 0), (0, 0.085)], 7, False), 'tooth', x, 0.245 - i * 0.006, s * (0.165 - i * 0.018))
    # Upper head: opens at the back
    j = Pile()
    j.add(tube([(0.06, -0.02, 0), (-0.14, 0.03, 0), (-0.42, -0.01, 0), (-0.76, -0.045, 0), (-0.98, -0.05, 0)], (0.24, 0.235, 0.185, 0.155, 0.12), 18), 'croc', grow=(1, 0.66, 1))
    for s in (-1, 1):
        j.add(ball(0.125, 16, 11), 'croc', -0.10, 0.155, s * 0.135).add(ball(0.092, 14, 10), 'tooth', -0.135, 0.185, s * 0.165).add(ball(0.05, 12, 8), 'nose', -0.175, 0.20, s * 0.215, grow=(1, 1.1, 0.8)).add(ball(0.035, 8, 6), 'croc2', -0.98, 0.045, s * 0.055)
        for i in range(6): j.add(lathe([(0.027, 0), (0, 0.085)], 7, False), 'tooth', -0.24 - i * 0.135, -0.085 - i * 0.003, s * (0.185 - i * 0.017), rx=180)
    return dict(body=(p, HERE), jaw=(j, (-0.62, 0.45, 0)))


# ---- The ship, on a round piece of sea
def vahan():
    n, m = 22, 12; long, wide, deep = 1.02, 0.42, 0.46
    def hull(u, v):
        x = (u * 2 - 1); w = wide * max(1 - abs(x) ** 2.6, 0) ** 0.62; a = math.pi * v; rise = 0.20 * abs(x) ** 2.2; k = 1 - 0.55 * abs(x) ** 3
        return x * long * (0.80 + 0.20 * (1 - math.sin(a))), 0.60 + rise - deep * k * math.sin(a) ** 0.72, -math.cos(a) * w
    p = Pile(); q = sheet(hull, n, m); p.add((q[0], [list(reversed(f)) for f in q[1]]), 'hull')
    edge = lambda x, s: (x * long, 0.60 + 0.20 * abs(x) ** 2.2, s * wide * max(1 - abs(x) ** 2.6, 0) ** 0.62)
    p.add(sheet(lambda u, v: (lambda e: (e[0], e[1] - 0.07, e[2] * (v * 2 - 1)))(edge(u * 1.96 - 0.98, 1)), n, 4), 'deckwood'); p.f[-n * 4:] = [list(reversed(f)) for f in p.f[-n * 4:]]
    for s in (-1, 1): p.add(tube([edge(x, s) for x in np.linspace(-1, 1, 23)], 0.045, 8), 'rim')
    for s in (-1, 1):
        for x in (-0.42, 0, 0.42):
            z = float(hull((x + 1) / 2, 0.25)[2]); p.add(lathe([(0.062, 0), (0.085, 0.012), (0.085, 0.04), (0.062, 0.05)], 16), 'port', x * 0.95, 0.42, s * (abs(z) - 0.045), rx=s * 78)
    p.add(cyl(0.045, 1.72, 12, 0.032), 'hull', 0.02, 0.44, 0).add(ball(0.055, 10, 7), 'port', 0.02, 2.17, 0)
    def canvas(side, foot, top, low, bulge, colour):
        def at(u, v): y = low + (top - low) * v; w = foot * (1 - v) ** 0.92; return side * (0.07 + w * u), y - 0.10 * u * (1 - v), bulge * math.sin(math.pi * min(u * 0.9 + 0.05, 1)) * (1 - v) ** 0.7
        f = sheet(at, 12, 12); p.add((f[0], f[1] if side > 0 else [list(reversed(g)) for g in f[1]]), colour)
    canvas(-1, 0.70, 1.98, 0.88, 0.20, 'sail'); canvas(1, 0.78, 1.86, 0.88, 0.22, 'sail2')
    p.add(tube([(-0.76, 0.86, 0), (0.84, 0.86, 0)], 0.026, 8), 'hull')
    flag = Pile(); g = sheet(lambda u, v: (0.36 * u, (v - 0.5) * 0.20 * (1 - u), 0.03 * math.sin(u * 5)), 8, 2); flag.add(g, 'flag')
    sea = Pile().add(sheet(lambda u, v: (lambda r, a: (r * math.cos(a), 0.16 + 0.035 * math.sin(r * 9 + 2 * math.sin(a * 2)) * min(1, (1.34 - r) * 4 + 0.2), -r * math.sin(a)))(1.32 * v + 1e-4, u * 2 * math.pi), 40, 9), 'sea'); sea.f = [list(reversed(f)) for f in sea.f]
    sea.add(lathe([(1.02, 0), (1.22, 0.05), (1.32, 0.16)], 40, False), 'sea').add(lathe([(1.30, 0.15), (1.335, 0.175), (1.30, 0.195)], 40, False), 'foam')
    return dict(ship=(p, (0, 0, 0)), flag=(flag, (0.05, 2.03, 0)), sea=(sea, HERE))


# ---- The ball
def dado():
    v, f = ball(0.92, 30, 18); p = Pile().add((v, f), 'ballred'); order = ['ballred', 'ballgold', 'ballwhite', 'ballteal', 'ballgold', 'ballwhite']
    p.paint = [order[int(((math.atan2(v[q].mean(0)[2], v[q].mean(0)[0]) / (2 * math.pi)) % 1) * 6) % 6] for q in f]
    for s in (-1, 1): p.add(lathe([(0.225, 0), (0.20, 0.035), (0, 0.045)], 24, False), 'ballwhite', 0, s * 0.892, 0, rx=0 if s > 0 else 180)
    return dict(ball=(p, (0, 0.92, 0)))


# ---- The duck
def batak():
    p = Pile(); p.add(fine(0.56), 'duck', 0, 0.80, -0.06, grow=(0.90, 0.80, 1.22)).add(ball(0.30, 16, 11), 'duck', 0, 0.96, -0.66, rx=38, grow=(0.8, 0.5, 1.2))
    for s in (-1, 1):
        p.add(tube([(s * 0.19, 0.44, 0.02), (s * 0.19, 0.07, 0.04)], 0.045, 9), 'bill')
        p.add(prism([(-0.05, -0.10), (0.05, -0.10), (0.17, 0.22), (0.085, 0.19), (0, 0.27), (-0.085, 0.19), (-0.17, 0.22)], 0.05), 'bill', s * 0.20, 0.035, 0.07, rx=90, grow=(1, 1, 1))
    h = Pile().add(tube([(0, -0.12, -0.05), (0, 0.10, 0.05), (0, 0.32, 0.06), (0, 0.48, 0.05)], (0.30, 0.21, 0.19, 0.2), 16, False), 'duck').add(fine(0.33), 'duck', 0, 0.62, 0.07, grow=(0.98, 0.98, 1.02))
    h.add(ball(0.165, 16, 10), 'bill', 0, 0.575, 0.44, grow=(1.05, 0.42, 1.45)).add(ball(0.14, 14, 8), 'bill', 0, 0.525, 0.40, rx=8, grow=(1.0, 0.36, 1.35)).add(ball(0.10, 10, 6), 'duck', 0, 0.93, -0.04, rx=-30, grow=(0.5, 1.1, 0.8))
    look(h, 0.175, 0.70, 0.315, 0.056)
    def wing(s): return Pile().add(ball(0.34, 18, 12), 'duck2', s * 0.045, -0.16, -0.14, rx=18, grow=(0.26, 0.72, 1.32)).add(ball(0.16, 12, 8), 'duck2', s * 0.05, -0.12, -0.54, rx=24, grow=(0.28, 0.6, 1.3))
    return dict(body=(p, HERE), head=(h, (0, 1.10, 0.36)), wingl=(wing(-1), (-0.47, 1.02, 0.02)), wingr=(wing(1), (0.47, 1.02, 0.02)))


# ---- The kite of Home, bigger and with its tail
def patang():
    k = things.kite(); p = Pile().put(k, grow=1.62); p.soft = {i: n for i, n in k.soft.items()}
    t = Pile(); at = [(0.05 * math.sin(i * 0.9), -i * 0.105, 0.03 * math.sin(i * 0.6)) for i in range(9)]; t.add(tube(at, 0.009, 6), 'line')
    for i, c in ((1, 'kitecap'), (3, 'green'), (5, 'kitecap'), (7, 'green')):
        v, f = things.bow(c).points, things.bow(c).f; t.add((v, f), c, *at[i], rz=20 * (-1) ** i, grow=0.21)
    return dict(kite=(p, (0, 1.62, 0)), tail=(t, (0, 1.62 - 0.62 * 1.62, 0)))


# ---- The drum: two sticks beat it
def dhol():
    p = Pile(); y = 0.62; skin = [(0.44, -0.70), (0.52, -0.42), (0.55, 0), (0.52, 0.42), (0.44, 0.70)]
    p.add(lathe(skin, 34, False), 'drum', 0, y, 0, rz=-90)
    for s in (-1, 1):
        p.add(lathe([(0.44, 0), (0.485, 0.02), (0.485, 0.10), (0.44, 0.12)], 34, False), 'hoop', s * 0.70, y, 0, rz=-90 * s).add(lathe([(0.44, 0), (0.43, 0.03), (0, 0.035)], 34, False), 'skinw', s * 0.76, y, 0, rz=-90 * s).add(lathe([(0.20, 0), (0.19, 0.012), (0, 0.014)], 28, False), 'gab', s * 0.795, y, 0, rz=-90 * s)
    n = 14; R = lambda x: 0.565 - 0.19 * abs(x) ** 2.2
    for i in range(n):
        a, b = 2 * math.pi * i / n, 2 * math.pi * (i + 0.5) / n; c = 2 * math.pi * (i + 1) / n
        for q, r in ((a, b), (c, b)):
            pts = [(x, y + R(x) * math.sin(q + (r - q) * (x + 0.70) / 1.40), R(x) * math.cos(q + (r - q) * (x + 0.70) / 1.40)) for x in np.linspace(-0.70, 0.70, 7)]; p.add(tube(pts, 0.021, 6, False), 'rope')
    for s in (-1, 1): p.add(tube([(s * 0.42, 0.045, -0.36), (s * 0.42, 0.10, -0.12), (s * 0.42, 0.10, 0.12), (s * 0.42, 0.045, 0.36)], 0.055, 8), 'hoop')
    def stick(s): return Pile().add(tube([(0, 0, 0), (-s * 0.16, 0.34, 0.02), (-s * 0.30, 0.70, 0.06)], (0.034, 0.030, 0.026), 9), 'stick').add(ball(0.065, 12, 8), 'skinw', -s * 0.0, -0.01, 0)
    return dict(drum=(p, HERE), stickl=(stick(-1), (-1.02, 0.80, 0.16)), stickr=(stick(1), (1.02, 0.80, 0.16)))


# ---- The spinning top. Its point is where it turns
def bhamardo():
    p = Pile(); n = 40
    for colour, line in (('steel', [(0.0, 0.0), (0.035, 0.05), (0.045, 0.24)]), ('toppink', [(0.06, 0.24), (0.20, 0.40), (0.37, 0.60)]), ('topteal', [(0.37, 0.60), (0.53, 0.78)]), ('toppink', [(0.53, 0.78), (0.66, 0.95), (0.72, 1.05)]), ('topgold', [(0.72, 1.05), (0.765, 1.15), (0.76, 1.26), (0.715, 1.34)]), ('toppink', [(0.715, 1.34), (0.56, 1.46), (0.34, 1.54), (0.12, 1.57)]), ('knob', [(0.10, 1.55), (0.085, 1.68), (0.12, 1.80), (0.11, 1.87), (0, 1.89)])):
        p.add(lathe(line, n, False), colour)
    for i in range(10):
        a = 2 * math.pi * i / 10; p.add(ball(0.062, 12, 8), 'topdot' if i % 2 else 'topteal', 0.755 * math.cos(a), 1.20, 0.755 * math.sin(a), ry=-math.degrees(a), grow=(0.35, 1, 1))
        a += math.pi / 10; p.add(ball(0.045, 10, 6), 'topgold', 0.50 * math.cos(a), 1.488, 0.50 * math.sin(a), grow=(1, 0.4, 1))
    return dict(top=(p, HERE))


# ---- The rickshaw drives to the right, as in the picture
def wheel3(): return Pile().add(lathe([(0.10, -0.075), (0.235, -0.085), (0.265, -0.05), (0.265, 0.05), (0.235, 0.085), (0.10, 0.075)], 26, False), 'rubber', rx=90).add(lathe([(0.13, -0.07), (0.13, 0.07)], 20, True, True), 'hub', rx=90).add(cyl(0.045, 0.19, 10), 'navy', 0, 0, -0.095, rx=90).add(box(0.20, 0.045, 0.155), 'robo2', 0, -0.0225, 0).add(box(0.045, 0.20, 0.155), 'robo2', 0, -0.10, 0)


def riksha():
    p = Pile(); W = 0.98
    p.add(box(1.56, 0.10, W, 0.04), 'navy', -0.16, 0.26, 0).add(box(0.44, 0.09, 0.46, 0.04), 'navy', 0.80, 0.27, 0).add(prism([(-0.98, 0.34), (-0.40, 0.34), (-0.40, 0.72), (-0.55, 0.80), (-0.98, 0.84)], W - 0.02), 'auto')
    for s in (-1, 1): p.add(box(0.52, 0.27, 0.05, 0.015), 'auto', -0.16, 0.34, s * (W / 2 - 0.035))
    p.add(box(0.46, 0.16, W - 0.16, 0.05), 'seat', -0.52, 0.62, 0).add(box(0.14, 0.46, W - 0.16, 0.05), 'seat', -0.78, 0.70, 0, rz=8)
    nose = lambda u, v: (lambda a, y: (0.60 + 0.42 * (1 - 0.35 * max(y - 0.62, 0) / 0.36) * math.cos(a) ** 0.55 * (0.9 + 0.1 * math.sin(math.pi * min(1, (y - 0.3) / 0.6))), y, (W / 2 - 0.02 - 0.04 * (y - 0.3)) * math.sin(a)))((u - 0.5) * math.pi * 0.998, 0.32 + 0.66 * v)
    q = sheet(nose, 20, 6); p.add((q[0], [list(reversed(f)) for f in q[1]]), 'auto').add(box(0.10, 0.62, W - 0.06, 0.03), 'auto', 0.56, 0.33, 0).add(ball(0.42, 18, 8), 'auto', 0.62, 0.955, 0, grow=(0.82, 0.10, 1.08))
    p.add(lathe([(0.10, 0), (0.115, 0.03), (0.10, 0.06), (0, 0.075)], 20, False), 'lampy', 0.985, 0.70, 0, rz=-90).add(lathe([(0.118, 0), (0.135, 0.025), (0.118, 0.045)], 20, False), 'hub', 0.975, 0.70, 0, rz=-90)
    for s in (-1, 1): p.add(ball(0.04, 10, 6), 'lampgold', 0.90, 0.60, s * 0.33).add(tube([(0.58, 0.97, s * 0.44), (0.46, 1.50, s * 0.42)], 0.028, 8), 'navy').add(tube([(-0.92, 0.82, s * 0.44), (-0.92, 1.50, s * 0.44)], 0.028, 8), 'navy').add(tube([(-0.30, 0.58, s * 0.455), (-0.30, 1.52, s * 0.44)], 0.022, 8), 'navy')
    p.add(sheet(lambda u, v: (0.60 - 0.135 * v, 0.99 + 0.50 * v, (0.5 - u) * 0.84), 6, 4), 'glassy').add(sheet(lambda u, v: (0.585 - 0.135 * v, 0.99 + 0.50 * v, (u - 0.5) * 0.84), 6, 4), 'glassy')
    p.add(tube([(0.52, 0.94, 0), (0.40, 1.04, 0)], 0.022, 8), 'navy').add(tube([(0.40, 1.04, -0.22), (0.40, 1.04, 0.22)], 0.022, 8), 'navy')
    def roof(out):
        def at(u, v): x = -1.0 + 1.54 * u; z = (v - 0.5) * 2; y = 1.49 + 0.15 * (1 - abs(z) ** 3.2) * (1 - 0.25 * abs(u * 2 - 1) ** 4); return x, y + out, z * (0.485 + out)
        return at
    q = sheet(roof(0.02), 16, 14); p.add((q[0], [list(reversed(f)) for f in q[1]]), 'autotop'); q = sheet(roof(-0.02), 16, 14); p.add(q, 'autotop')
    for s in (-1, 1): p.add(tube([(-1.0, 1.49, s * 0.49), (0.54, 1.49, s * 0.49)], 0.032, 8), 'autotop')
    p.add(prism([(-0.94, 0.82), (-0.94, 1.52), (-0.90, 1.52), (-0.90, 0.82)], 0.88), 'autotop')
    return dict(body=(p, HERE), wheel1=(wheel3(), (0.72, 0.265, 0)), wheel2=(wheel3(), (-0.62, 0.265, 0.46)), wheel3=(wheel3(), (-0.62, 0.265, -0.46)))


# ---- The rocket stands on its three fins
def yaan():
    p = Pile(); n = 34
    p.add(lathe([(0.30, 0.42), (0.36, 0.50), (0.40, 0.78), (0.405, 1.06), (0.385, 1.30), (0.372, 1.38)], n, False, True), 'rocket').add(lathe([(0.374, 1.38), (0.33, 1.58), (0.24, 1.80), (0.12, 1.98), (0.03, 2.06), (0, 2.07)], n, False), 'fin').add(lathe([(0.378, 0), (0.392, 0.015), (0.392, 0.045), (0.375, 0.06)], n, False), 'navy', 0, 1.35, 0).add(lathe([(0.20, 0.30), (0.26, 0.31), (0.31, 0.43), (0.28, 0.44)], n, False, True), 'navy')
    p.add(lathe([(0.15, 0), (0.185, 0.02), (0.185, 0.06), (0.14, 0.075)], 26, False), 'ringteal', 0, 1.06, 0.365, rx=90).add(lathe([(0.145, 0.04), (0.10, 0.065), (0, 0.075)], 26, False), 'glassy', 0, 1.06, 0.365, rx=90)
    for i in range(3):
        a = 90 + i * 120; blade = prism([(0.30, 0.86), (0.39, 0.86), (0.66, 0.42), (0.70, 0.0), (0.58, 0.02), (0.50, 0.30), (0.30, 0.46)], 0.07); p.add(blade, 'fin', ry=a - 90 - 30)
    f = Pile().add(lathe([(0, -0.62), (0.10, -0.44), (0.19, -0.20), (0.17, 0.0)], 20), 'flame1').add(lathe([(0, -0.40), (0.06, -0.28), (0.11, -0.10), (0.10, 0.012)], 16), 'flame2')
    return dict(rocket=(p, HERE), flame=(f, (0, 0.33, 0)))


# ---- The robot of the lessons
def robot():
    p = Pile(); p.add(box(0.96, 0.72, 0.60, 0.13), 'chest', 0, 0.40, 0).add(box(0.56, 0.32, 0.05, 0.02), 'panel', 0, 0.60, 0.30).add(cyl(0.13, 0.12, 18), 'robo2', 0, 1.10, 0)
    for x, c in ((-0.16, 'lampgold'), (0, 'lampred'), (0.16, 'lampgreen')): p.add(lathe([(0.062, 0), (0.055, 0.035), (0, 0.05)], 16, False), c, x, 0.76, 0.325, rx=90)
    for s in (-1, 1): p.add(cyl(0.095, 0.30, 16), 'robo2', s * 0.24, 0.12, 0).add(box(0.27, 0.13, 0.40, 0.05), 'robo2', s * 0.24, 0, 0.05).add(cyl(0.11, 0.10, 16), 'robo2', s * 0.49, 0.93, 0, rz=-s * 90)
    h = Pile().add(box(0.98, 0.70, 0.64, 0.16), 'robo', 0, 0.02, 0).add(box(0.76, 0.48, 0.06, 0.028), 'face', 0, 0.13, 0.315).add(cyl(0.035, 0.18, 10), 'robo2', 0, 0.70, 0).add(ball(0.095, 16, 11), 'lampred', 0, 0.94, 0)
    for s in (-1, 1): h.add(ball(0.075, 16, 11), 'nose', s * 0.19, 0.43, 0.375, grow=(1, 1.1, 0.5)).add(ball(0.027, 8, 5), 'gleam', s * 0.19 + 0.028, 0.465, 0.41).add(cyl(0.10, 0.07, 16), 'robo2', s * 0.485, 0.37, 0, rz=-s * 90)
    h.add(tube([(-0.13, 0.265, 0.378), (-0.07, 0.225, 0.380), (0, 0.212, 0.380), (0.07, 0.225, 0.380), (0.13, 0.265, 0.378)], 0.018, 8), 'nose')
    def arm(s): return Pile().add(ball(0.115, 14, 10), 'robo2', s * 0.04, 0, 0).add(tube([(s * 0.04, 0, 0), (s * 0.16, -0.20, 0.02), (s * 0.20, -0.42, 0.10)], (0.075, 0.07, 0.07), 12), 'robo2').add(ball(0.12, 14, 10), 'robo', s * 0.205, -0.47, 0.12)
    return dict(body=(p, HERE), head=(h, (0, 1.19, 0)), arml=(arm(-1), (-0.57, 0.93, 0)), armr=(arm(1), (0.57, 0.93, 0)))


# ---- The computer on its table: screen, keys and mouse. No letters on the keys
def computer():
    p = Pile(); T = 0.86
    p.add(box(2.1, 0.09, 1.10, 0.03), 'table', 0, T - 0.09, 0)
    for x in (-0.94, 0.94):
        for z in (-0.44, 0.44): p.add(box(0.10, T - 0.09, 0.10, 0.02), 'table', x, 0, z)
    p.add(box(1.84, 0.12, 0.05), 'table', 0, T - 0.22, -0.44).add(box(0.05, 0.12, 0.84), 'table', -0.94, T - 0.22, 0).add(box(0.05, 0.12, 0.84), 'table', 0.94, T - 0.22, 0)
    p.add(box(0.52, 0.045, 0.32, 0.02), 'navy', 0, T, -0.22).add(box(0.15, 0.24, 0.08, 0.02), 'robo2', 0, T + 0.03, -0.27).add(box(1.24, 0.80, 0.09, 0.035), 'navy', 0, T + 0.20, -0.22).add(box(0.62, 0.42, 0.06, 0.03), 'navy', 0, T + 0.38, -0.29)
    z = -0.172; s = Pile(); x0, y0 = 0.56, 0.62  # the picture on the screen: sky, sun, two hills and the kite
    s.add(prism([(-x0, 0), (x0, 0), (x0, y0 + 0.05), (-x0, y0 + 0.05)], 0.004), 'skyglow').add(prism([(0.115 * math.cos(a), 0.115 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 25)[:-1]], 0.004), 'sunglow', -0.34, 0.50, 0.003)
    s.add(prism([(-x0, 0)] + [(x, 0.17 + 0.07 * math.sin(x * 4.2 + 0.6)) for x in np.linspace(-x0, x0, 15)][0:15] + [(x0, 0)], 0.004), 'hillglow2', 0, 0, 0.003).add(prism([(-x0, 0)] + [(x, 0.085 + 0.055 * math.sin(x * 5.1 + 3.4)) for x in np.linspace(-x0, x0, 15)] + [(x0, 0)], 0.004), 'hillglow', 0, 0, 0.006)
    k = Pile(); [k.add(prism(o, 0.004), c) for o, c in (([(0, -0.13), (0, 0), (-0.10, 0)], 'fin'), ([(0, -0.13), (0.10, 0), (0, 0)], 'ringteal'), ([(0, 0), (0, 0.11), (-0.10, 0)], 'ringteal'), ([(0, 0), (0.10, 0), (0, 0.11)], 'fin'))]; k.add(tube([(0, -0.13, 0), (0.03, -0.20, 0), (-0.01, -0.27, 0)], 0.006, 5), 'navy')
    b = Pile().add(box(0.94, 0.045, 0.32, 0.018), 'case', 0, 0, 0, rx=4)
    for r in range(4):
        for c in range(13): b.add(box(0.055, 0.022, 0.052), 'keys', -0.405 + c * 0.0675, 0.043 + 0.0045 * (1.5 - r), -0.105 + r * 0.064, rx=4)
    b.add(box(0.36, 0.022, 0.045), 'keys', 0, 0.034, 0.146, rx=4)
    m = Pile().add(ball(0.10, 18, 11), 'keys', 0, 0.022, 0, grow=(0.72, 0.62, 1.05)).add(tube([(0, 0.05, -0.10), (0.05, 0.02, -0.24), (-0.10, 0.02, -0.42)], 0.010, 6), 'robo2').add(box(0.012, 0.012, 0.06), 'navy', 0, 0.078, -0.05, rx=-18)
    return dict(desk=(p, HERE), screen=(s, (0, T + 0.265, z)), kite=(k, (0.18, T + 0.64, z + 0.012)), keys=(b, (-0.12, T, 0.26)), mouse=(m, (0.62, T, 0.30)))


# ---- Sun and shadow: a round piece of field, a stick, stones for the hours, and the sun
def shadow():
    g = Pile().add(lathe([(0, -0.50), (0.34, -0.44), (0.80, -0.36), (1.28, -0.20), (1.50, -0.10), (1.52, -0.03), (1.47, 0.0)], 44, False), 'soil2').add(lathe([(1.475, -0.004), (0, 0.0)], 44, False), 'lawn2')
    r = np.random.default_rng(4)
    for i in range(38):
        a, d = r.uniform(0, 2 * math.pi), r.uniform(1.12, 1.40)
        for j in range(3): b = a + r.uniform(-0.05, 0.05); g.add(lathe([(0.018, 0), (0, r.uniform(0.07, 0.13))], 4, False), 'leafgreen', d * math.cos(b), 0, d * math.sin(b), rx=r.uniform(-20, 20), rz=r.uniform(-20, 20))
    stones = Pile()
    for i in range(7): a = math.pi * i / 6; stones.add(ball(0.085, 12, 8), 'stone2', 0.98 * math.cos(a), 0.02, 0.98 * math.sin(a), ry=i * 40, grow=(1.15, 0.62, 0.9))
    stick = Pile().add(cyl(0.045, 1.0, 12, 0.038), 'bamboo').add(lathe([(0.052, 0), (0.056, 0.012), (0.052, 0.024)], 12, False), 'bamboo', 0, 0.34, 0).add(lathe([(0.050, 0), (0.053, 0.012), (0.050, 0.024)], 12, False), 'bamboo', 0, 0.68, 0).add(ball(0.055, 12, 8), 'fin', 0, 1.0, 0)
    sun = Pile().add(fine(0.20), 'sunny2')
    for i in range(12): sun.add(lathe([(0.042, 0), (0, 0.13)], 8, False), 'ray', 0.245 * math.sin(i * math.pi / 6), 0.245 * math.cos(i * math.pi / 6), 0, rz=-i * 30)
    return dict(ground=(g, HERE), stones=(stones, HERE), stick=(stick, HERE), sun=(sun, HERE))


# ---- The glass bowl with water, and four things to drop into it
def bowl():
    n = 44; wall = [(0.40, 0.04), (0.72, 0.16), (0.92, 0.38), (1.0, 0.66), (1.0, 0.92)]
    g = Pile().add(lathe(wall, n, False), 'glassy').add(lathe([(1.0, 0.92), (1.03, 0.94), (1.02, 0.97), (0.98, 0.97), (0.97, 0.94)], n, False), 'glassy').add(lathe([(0.38, 0), (0.42, 0.01), (0.40, 0.05)], n, False), 'glassy')
    w = Pile().add(lathe([(0.40, 0.055), (0.70, 0.17), (0.90, 0.385), (0.98, 0.665), (0.982, 0.72)], n, False), 'sea').add(lathe([(0.982, 0.72), (0.5, 0.72), (0, 0.72)], n, False), 'sea')
    leaf = Pile(); f = sheet(lambda u, v: (lambda x, s: (x, 0.035 + 0.05 * abs(s) ** 1.5 - 0.03 * x * x, s * 0.19 * math.sin(math.pi * min(max(u, 0.01), 0.99)) ** 0.8))((u - 0.5) * 0.64, v * 2 - 1), 12, 6); leaf.add((f[0], [list(reversed(q)) for q in f[1]]), 'leafgreen').add(tube([(-0.44, 0.03, 0), (-0.2, 0.035, 0), (0.05, 0.038, 0), (0.28, 0.02, 0)], 0.012, 6), 'vein')
    coin = Pile().add(lathe([(0.115, -0.018), (0.13, -0.012), (0.13, 0.012), (0.115, 0.018), (0.098, 0.018), (0.095, 0.012), (0, 0.012)], 28, False, True), 'coin')
    spoon = Pile().add(tube([(0.05, 0.0, 0), (0.22, 0.03, 0), (0.44, 0.035, 0), (0.58, 0.02, 0)], (0.03, 0.022, 0.026, 0.035), 10), 'steel').add(ball(0.13, 18, 8), 'steel', -0.06, 0.0, 0, grow=(1.25, 0.32, 0.85))
    wood = Pile().add(box(0.50, 0.15, 0.20, 0.025, True), 'woodbit', 0, -0.075, 0)
    return dict(leaf=(leaf, HERE), coin=(coin, HERE), spoon=(spoon, HERE), wood=(wood, HERE), water=(w, HERE), glass=(g, HERE))


# ---- The folded paper bridge between two books
def bridge():
    p = Pile(); H = 0.74
    for s, c in ((-1, 'book1'), (1, 'book2')):
        x = s * 1.02; p.add(box(0.52, 0.045, 0.86, 0.012), c, x, 0, 0).add(box(0.52, 0.045, 0.86, 0.012), c, x, 0.325, 0).add(box(0.045, 0.37, 0.86, 0.015), c, x + s * 0.245, 0, 0).add(box(0.46, 0.28, 0.80), 'pages', x - s * 0.005, 0.045, 0)
        p.add(box(0.48, 0.04, 0.80, 0.012), 'book2' if s < 0 else 'book1', x + s * 0.01, 0.37, 0.02, ry=s * 4).add(box(0.42, 0.25, 0.74), 'pages', x + s * 0.005, 0.41, 0.02, ry=s * 4).add(box(0.48, 0.04, 0.80, 0.012), 'book2' if s < 0 else 'book1', x + s * 0.01, 0.66, 0.02, ry=s * 4)
    q = Pile(); n = 10; half = 1.18; deep = 0.36  # folds run from book to book
    line = [((i / n - 0.5) * 2 * deep, 0.0 if i % 2 else 0.13) for i in range(n + 1)]
    for t in (0.0, 0.008):
        f = sheet(lambda u, v: ((u - 0.5) * 2 * half, line[min(int(round(v * n)), n)][1] + t, line[min(int(round(v * n)), n)][0]), 8, n); q.add((f[0], f[1] if t == 0 else [list(reversed(g)) for g in f[1]]), 'sheet'); q.paint[-8 * n:] = ['sheet2' if j % 2 else 'sheet' for j in range(n) for _ in range(8)]
    coin = lambda: Pile().add(lathe([(0.15, -0.022), (0.17, -0.014), (0.17, 0.014), (0.15, 0.022), (0.128, 0.022), (0.124, 0.014), (0, 0.014)], 28, False, True), 'coin')
    return dict(books=(p, HERE), paper=(q, (0, H - 0.04, 0)), coin1=(coin(), (-0.36, H + 0.115, 0.02)), coin2=(coin(), (0.02, H + 0.115, -0.05)), coin3=(coin(), (0.40, H + 0.115, 0.04)))


# ---- The signpost: every board shows another way
def signpost():
    p = Pile().add(cyl(0.075, 1.98, 14, 0.065), 'bamboo').add(ball(0.09, 14, 9), 'lampgold', 0, 2.0, 0)
    for i in range(8): a = i * math.pi / 4; p.add(ball(0.12, 12, 8), 'stone2', 0.19 * math.cos(a), 0.035, 0.19 * math.sin(a), ry=i * 50, grow=(1, 0.7, 0.85))
    p.add(lathe([(0.62, 0), (0.55, 0.035), (0, 0.045)], 34, False), 'lawn2')
    board = prism([(-0.16, -0.155), (0.58, -0.155), (0.82, 0), (0.58, 0.155), (-0.16, 0.155)], 0.07)
    for y, a, c in ((1.72, 14, 'board1'), (1.30, 196, 'board2'), (0.88, -28, 'board3')):
        p.add(board, c, 0.075 * math.sin(math.radians(a)), y, 0.075 * math.cos(math.radians(a)), ry=a)
        for d in (0.02, 0.10): p.add(ball(0.018, 8, 5), 'hub', *(np.array([d - 0.06, y, 0.0]) @ np.eye(3) + (0.075 * math.sin(math.radians(a)) + 0.04 * math.sin(math.radians(a)), 0, 0.115 * math.cos(math.radians(a)))))
    return dict(post=(p, HERE))


figure = lambda name: lambda: dict(body=(animals.ANIMALS[name](), HERE))
MODELS = dict(galudiyu=galudiyu, kutro=kutro, magar=magar, vahan=vahan, dado=dado, batak=batak, patang=patang, dhol=dhol, bhamardo=bhamardo, riksha=riksha, yaan=yaan, robot=robot, computer=computer, shadow=shadow, bowl=bowl, bridge=bridge, signpost=signpost,
              **{name: figure(name) for name in animals.ANIMALS})
FLIES = {'patang'}  # these do not stand on the ground, so it does not darken them

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name in sys.argv[1:] or MODELS:
        new_scene(1); a = Model(); n = 0
        for part, (pile, at) in MODELS[name]().items():
            v, c, t, q = shaped(pile, floor=None if name in FLIES else -at[1]); a.mesh(part, v, t, colours=c, normals=q, at=at); n += len(t)
        a.write(f'{OUT}/{name}.glb'); print(f'{name}: {n} triangles, {os.path.getsize(f"{OUT}/{name}.glb") // 1000} KB')
