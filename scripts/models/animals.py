"""The eight animals of the site (src/client/animals.ts) as figures. Each stands on two feet and holds the string of the kite. About 2 high."""
import math
import numpy as np
from kit import *
import things

paint('elephant', '#A9BCCB', '#97ABBC'); paint('ear', '#F0B6C6'); paint('peacock', '#1F6FBF', '#175BA3'); paint('plume', '#1E8A4C', '#2FA35F'); paint('eye1', '#F7B417'); paint('eye2', '#0E5FA8'); paint('lion', '#F7B94A', '#EDA735'); paint('mane', '#A8652F', '#8C4F22'); paint('muzzle', '#FFF0D2')
paint('monkey', '#8A5A34', '#75492A'); paint('face', '#FFE4C0'); paint('parrot', '#4BAE62', '#3A9A52'); paint('wing', '#1E7B45', '#2A8C52'); paint('beakred', '#E4473B'); paint('turtle', '#8ED06A', '#7CC158'); paint('shell', '#1E7B45', '#176A3A'); paint('plate', '#4BAE62'); paint('camel', '#DDA469', '#CD9256'); paint('cat', '#FB9A45', '#F08A32'); paint('stripe', '#CE6A1D'); paint('black', '#1B2233'); paint('tusk', '#FFFFFF')


def eyes(p, y, z, d=0.17, r=0.06):
    for s in (-1, 1): p.add(ball(r, 8, 6), 'black', s * d, y, z).add(ball(r * 0.38, 5, 3), 'tusk', s * d + r * 0.3, y + r * 0.45, z + r * 0.75)
    return p


def body(p, colour, belly, w=0.42, high=0.98, arms=True):
    p.add(lathe([(w * 0.62, 0.24), (w * 1.05, 0.40), (w * 1.08, 0.62), (w * 0.86, 0.86), (w * 0.55, high + 0.04)], 13), colour).add(ball(w * 0.86, 10, 7), belly, 0, 0.58, 0.115, grow=(0.86, 1, 0.86))
    for s in (-1, 1):
        p.add(lathe([(0.15, 0), (0.17, 0.08), (0.14, 0.3)], 9, False), colour, s * 0.2, 0, 0.02).add(ball(0.17, 8, 5), colour, s * 0.2, 0.07, 0.10, grow=(1, 0.55, 1.25))
        if arms: p.add(tube([(s * w * 0.75, 0.86, 0.02), (s * (w + 0.16), 0.70, 0.22), (s * 0.40, 0.70, 0.50)], (0.11, 0.10, 0.11), 7), colour)
    return p


def hathi():
    p = body(Pile(), 'elephant', 'elephant', 0.46); y = 1.42; p.add(ball(0.46, 14, 10), 'elephant', 0, y, 0.05)
    for s in (-1, 1): p.add(ball(0.42, 12, 8), 'elephant', s * 0.62, y + 0.03, -0.08, ry=s * 16, grow=(0.86, 1.05, 0.22)).add(ball(0.3, 10, 7), 'ear', s * 0.62, y + 0.01, 0.0, ry=s * 16, grow=(0.8, 1.05, 0.2)).add(tube([(s * 0.17, y - 0.20, 0.42), (s * 0.20, y - 0.34, 0.56), (s * 0.19, y - 0.32, 0.68)], (0.05, 0.045, 0.012), 6), 'tusk')
    return eyes(p.add(tube([(0, y - 0.05, 0.40), (0, y - 0.22, 0.60), (0, y - 0.48, 0.64), (0.02, y - 0.62, 0.74), (0.04, y - 0.60, 0.88)], (0.17, 0.14, 0.11, 0.09, 0.08), 9), 'elephant'), y + 0.10, 0.44, 0.19)


def mor():
    p = Pile()
    for i in range(11):
        a = math.radians(-78 + i * 15.6); c, s = math.cos(a), math.sin(a); L = 1.42
        p.add(prism([(-0.05, 0.1), (0.05, 0.1), (0.17, L * 0.8), (0.12, L), (0, L + 0.08), (-0.12, L), (-0.17, L * 0.8)], 0.03), 'plume', 0, 0.62, -0.24 - 0.004 * i, rz=-math.degrees(a)).add(cyl(0.13, 0.03, 10), 'eye1', s * L * 0.86, 0.62 + c * L * 0.86, -0.20, rx=90).add(cyl(0.075, 0.03, 8), 'eye2', s * L * 0.86, 0.62 + c * L * 0.86, -0.175, rx=90)
    body(p, 'peacock', 'peacock', 0.36, arms=False); y = 1.46; p.add(tube([(0, 0.85, 0.02), (0, 1.15, 0.05), (0, 1.38, 0.04)], (0.24, 0.17, 0.18), 10, False), 'peacock').add(ball(0.27, 12, 9), 'peacock', 0, y, 0.05).add(lathe([(0.09, 0), (0, 0.24)], 7, False), 'beak', 0, y - 0.03, 0.28, rx=90)
    for s in (-1, 1): p.add(tube([(s * 0.28, 0.84, 0), (s * 0.50, 0.66, 0.2), (s * 0.38, 0.70, 0.48)], (0.12, 0.10, 0.07), 7), 'wing')
    for d in (-1, 0, 1): p.add(cyl(0.012, 0.2, 4), 'eye2', d * 0.03, y + 0.24, 0.0, rz=-d * 24).add(ball(0.04, 6, 4), 'eye1', d * 0.12, y + 0.45, 0)
    return eyes(p, y + 0.06, 0.27, 0.13, 0.05)


def sinh():
    p = body(Pile(), 'lion', 'muzzle'); y = 1.42
    for i in range(12): a = i * math.pi / 6; p.add(ball(0.22, 6, 5), 'mane', 0.42 * math.cos(a), y + 0.42 * math.sin(a), -0.05)
    p.add(ball(0.44, 14, 9), 'mane', 0, y, -0.12).add(ball(0.40, 14, 10), 'lion', 0, y, 0.08).add(ball(0.17, 9, 6), 'muzzle', 0, y - 0.13, 0.40, grow=(1.25, 0.85, 0.8)).add(ball(0.065, 7, 5), 'black', 0, y - 0.04, 0.54, grow=(1.2, 0.8, 0.8))
    for s in (-1, 1): p.add(ball(0.11, 8, 6), 'lion', s * 0.33, y + 0.36, 0.04)
    return eyes(p.add(tube([(0, 0.4, -0.4), (0.3, 0.45, -0.6), (0.5, 0.75, -0.55)], (0.05, 0.045, 0.04), 6), 'lion').add(ball(0.11, 7, 5), 'mane', 0.52, 0.82, -0.55), y + 0.09, 0.43)


def vandro():
    p = body(Pile(), 'monkey', 'face'); y = 1.42; p.add(ball(0.42, 14, 10), 'monkey', 0, y, 0.02)
    for s in (-1, 1): p.add(ball(0.16, 9, 6), 'monkey', s * 0.44, y, 0, grow=(1, 1.1, 0.5)).add(ball(0.10, 8, 5), 'ear', s * 0.45, y, 0.05, grow=(1, 1.1, 0.5)).add(ball(0.21, 10, 7), 'face', s * 0.13, y + 0.10, 0.26, grow=(1, 1.05, 0.8))
    p.add(ball(0.27, 11, 8), 'face', 0, y - 0.12, 0.24, grow=(1.1, 0.85, 0.85)).add(ball(0.04, 6, 4), 'black', 0, y - 0.03, 0.49, grow=(1.4, 0.8, 0.7)).add(tube([(-0.10, y - 0.16, 0.445), (0, y - 0.20, 0.465), (0.10, y - 0.16, 0.445)], 0.014, 4), 'black')
    return eyes(p.add(tube([(0, 0.35, -0.36), (0.35, 0.4, -0.55), (0.6, 0.8, -0.5), (0.45, 1.05, -0.45)], (0.05, 0.05, 0.045, 0.03), 6), 'monkey'), y + 0.10, 0.42, 0.13)


def popat():
    p = body(Pile(), 'parrot', 'parrot', 0.40, arms=False); y = 1.34; p.add(lathe([(0.40, 0), (0.40, 0.2), (0.34, 0.44), (0.18, 0.60), (0, 0.65)], 13, False), 'parrot', 0, 0.88, 0.02).add(lathe([(0.41, 0), (0.41, 0.07)], 13, False), 'line', 0, 0.98, 0.02)
    for s in (-1, 1): p.add(tube([(s * 0.36, 0.88, -0.02), (s * 0.56, 0.68, 0.18), (s * 0.38, 0.70, 0.48)], (0.14, 0.13, 0.08), 7), 'wing').add(ball(0.13, 9, 6), 'tusk', s * 0.18, y + 0.06, 0.27, grow=(1, 1, 0.6))
    return eyes(p.add(tube([(0, y + 0.0, 0.34), (0, y - 0.03, 0.52), (0, y - 0.17, 0.56), (0, y - 0.24, 0.50)], (0.13, 0.11, 0.06, 0.01), 8), 'beakred').add(prism([(-0.13, 0), (0.13, 0), (0.09, -0.6), (-0.09, -0.6)], 0.05), 'beakred', 0, 0.5, -0.42, rx=22), y + 0.07, 0.36, 0.18, 0.05)


def kachbo():
    p = body(Pile(), 'turtle', 'muzzle'); p.add(ball(0.56, 13, 9), 'shell', 0, 0.70, -0.20, grow=(1, 1.08, 0.72)); y = 1.44
    for i in range(6): a = i * math.pi / 3; p.add(ball(0.15, 6, 4), 'plate', 0.31 * math.cos(a), 0.74 + 0.33 * math.sin(a), -0.50, grow=(1, 1, 0.5))
    p.add(ball(0.17, 6, 4), 'plate', 0, 0.74, -0.58, grow=(1, 1, 0.4)).add(cyl(0.18, 0.3, 9, 0.16, False), 'turtle', 0, 0.95, 0.02).add(ball(0.36, 14, 10), 'turtle', 0, y, 0.06, grow=(1.05, 0.95, 1)).add(tube([(-0.13, y - 0.10, 0.39), (0, y - 0.15, 0.415), (0.13, y - 0.10, 0.39)], 0.015, 4), 'black')
    return eyes(p, y + 0.08, 0.37, 0.16)


def unt():
    p = body(Pile(), 'camel', 'muzzle', 0.40); y = 1.72; p.add(ball(0.30, 10, 7), 'camel', 0, 0.98, -0.32, grow=(0.9, 1.05, 0.9)).add(box(0.62, 0.05, 0.4, 0.02), 'line', 0, 1.22, -0.30).add(tube([(0, 0.88, 0.05), (0, 1.12, 0.22), (0, 1.40, 0.14), (0, 1.62, 0.10)], (0.22, 0.16, 0.13, 0.14), 9, False), 'camel')
    p.add(ball(0.25, 12, 8), 'camel', 0, y, 0.10).add(ball(0.18, 10, 7), 'muzzle', 0, y - 0.09, 0.34, grow=(1, 0.8, 1.1)).add(ball(0.10, 7, 5), 'camel', 0, y + 0.24, 0.05, grow=(1.2, 0.8, 1)).add(tube([(-0.09, y - 0.15, 0.50), (0, y - 0.17, 0.53), (0.09, y - 0.15, 0.50)], 0.013, 4), 'black')
    for s in (-1, 1): p.add(ball(0.08, 6, 4), 'camel', s * 0.26, y + 0.15, 0.02, grow=(1.2, 0.8, 0.6)).add(ball(0.02, 5, 3), 'black', s * 0.05, y - 0.03, 0.52)
    return eyes(p, y + 0.06, 0.29, 0.14, 0.05)


def biladi():
    p = body(Pile(), 'cat', 'muzzle', 0.40); y = 1.40; p.add(ball(0.42, 14, 10), 'cat', 0, y, 0.05, grow=(1.05, 0.95, 0.95))
    for s in (-1, 1):
        p.add(lathe([(0.17, 0), (0, 0.34)], 4, False), 'cat', s * 0.27, y + 0.26, 0.02, rz=-s * 14).add(lathe([(0.10, 0), (0, 0.22)], 4, False), 'ear', s * 0.27, y + 0.28, 0.08, rz=-s * 14)
        for d in (-1, 1): p.add(tube([(s * 0.18, y - 0.12, 0.42), (s * 0.52, y - 0.10 + d * 0.06, 0.40)], (0.009, 0.003), 3), 'tusk')
    for d in (-1, 0, 1): p.add(box(0.05, 0.2, 0.05, 0.015), 'stripe', d * 0.12, y + 0.22, 0.32 - abs(d) * 0.02, rx=-38)
    p.add(ball(0.17, 9, 6), 'muzzle', 0, y - 0.13, 0.37, grow=(1.3, 0.75, 0.7)).add(ball(0.05, 6, 4), 'ear', 0, y - 0.05, 0.49, grow=(1.3, 0.8, 0.8)).add(tube([(0, 0.35, -0.38), (-0.35, 0.42, -0.55), (-0.55, 0.8, -0.5), (-0.4, 1.05, -0.45)], (0.07, 0.07, 0.065, 0.05), 7), 'cat')
    return eyes(p, y + 0.09, 0.42)


ANIMALS = dict(hathi=hathi, mor=mor, sinh=sinh, vandro=vandro, popat=popat, kachbo=kachbo, unt=unt, biladi=biladi)
