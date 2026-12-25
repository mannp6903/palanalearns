"""The field at the bottom of every page: our own trees, wheat and grass, without houses and without sky (the page's own sky shines through).

    python scripts/models/land.py [samples]     writes public/village/land-phone.webp and land-wide.webp
"""
import math, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import bpy
import numpy as np
from PIL import Image
from kit import *
import things

samples = int(sys.argv[1]) if sys.argv[1:] and sys.argv[1].isdigit() else 96
paint('lawn', '#A9D670', '#8CC35C', 'leafy', 0.5, 0.0, 0.5); paint('hill', '#86C163', '#6FB05A', 'leafy', 0.25, 0.0, 0.5); paint('soil', '#C9A56B', '#B58E57', 'leafy', 1.4)


def height(x, z):
    """Low in the middle, where the Parents link stands, and softly higher at the sides and far away."""
    return 0.55 * np.cos(x * 0.16 + 0.8) * np.clip((6 - z) / 12, 0, 1) + 0.05 * np.minimum(np.abs(x), 16) + np.clip((-z - 8) / 22, 0, 1) * (1.6 + 0.9 * np.sin(x * 0.11 + 1.1))


def land(name, colour, x0, x1, z0, z1, lift=0.0, nx=120, nz=60):
    def at(u, v): x, z = x0 + (x1 - x0) * u, z0 + (z1 - z0) * v; return (x, float(height(np.array(x), np.array(z))) + lift, z)
    make(Pile().add(sheet(at, nx, nz), colour), name, 180)


have = {}
def stand(name, x, z, size=1.0, turn=0, more=True):
    if name not in have:
        have[name] = make(things.REPEAT[name](more), name, 180); have[name].location = (0, 0, -90)
    o = bpy.data.objects.new(name, have[name].data); bpy.context.collection.objects.link(o)
    o.location = (x, -z, float(height(np.array(x), np.array(z))) - 0.03); o.scale = (size,) * 3; o.rotation_euler[2] = math.radians(turn)


def shot(name, w, h, eye, look, fov, trees, fields, quality):
    global have
    have = {}; s = new_scene(samples); s.render.film_transparent = True; r = np.random.default_rng(3)
    land('lawn', 'lawn', -46, 46, 14, -12); land('hill', 'hill', -70, 70, -12, -46)
    for x0, x1, z0, z1, kind in fields:
        for z in np.arange(z0, z1, 0.62):
            for x in np.arange(x0, x1, 0.34): stand(kind, x + r.uniform(-0.1, 0.1), z + r.uniform(-0.08, 0.08), r.uniform(1.0, 1.35), r.uniform(0, 360))
    for t in trees: stand(*t)
    for _ in range(420):
        x, z = r.uniform(-26, 26), r.uniform(-7, 4)
        if any(a - 0.6 < x < b + 0.6 and c - 0.6 < z < d + 0.6 for a, b, c, d, _ in fields): continue
        stand('tuft' if r.random() < 0.86 else 'bloom', x, z, r.uniform(0.9, 1.5), r.uniform(0, 360))
    camera(eye, look, fov, w, h)
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; path = f'/tmp/land-{name}.exr'; s.render.filepath = path; bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(path); a = np.empty(len(i.pixels), np.float32); i.pixels.foreach_get(a); a = a.reshape(i.size[1], i.size[0], 4)[::-1]
    alpha = np.clip(a[..., 3:], 0, 1); colour = a[..., :3] / np.maximum(alpha, 1e-3)
    out = np.concatenate([screen(tone(colour)), alpha], -1); out[alpha[..., 0] < 0.004] = 0
    out = out[max(0, int(np.argmax(alpha[..., 0].max(1) > 0.02)) - 4):]; print(name, out.shape[1], 'x', out.shape[0])  # no empty lines above the trees
    Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(f'public/village/land-{name}.webp', quality=quality, method=6, alpha_quality=70)


# A row of trees far away, bigger trees at both sides, open grass in the middle: the Parents link stands there.
FAR = [('far', x + (i * 5 % 3) * 0.7, -27 - (i * 7 % 4) * 2.2, 1.15 + (i * 7 % 5) * 0.12, i * 50) for i, x in enumerate(np.linspace(-44, 44, 27))]
WIDE = [('banyan', -16.8, -6, 1.05, 20), ('neem', -11.6, -10, 1.0, 60), ('palm', 12.8, -7, 1.0, 0), ('palm', 14.8, -8.6, 1.12, 140), ('neem', 18.6, -6.5, 1.05, 200), ('asopalav', -21, -9, 1.05, 0), ('asopalav', 22.6, -10, 1.0, 30), ('asopalav', 24.2, -10.5, 1.1, 90), ('banana', 10.4, -6, 1.1, 40), ('bush', -9.4, -6.2, 1.2, 0), ('bush', 16.4, -3.6, 1.3, 70), ('bush', -19.6, -2.8, 1.4, 10), ('rose', -13.6, -2.2, 1.2, 0), ('rose', 9.4, -3.0, 1.2, 50)]
TALL = [('neem', -7.4, -5.5, 0.9, 60), ('palm', 6.6, -5, 0.86, 0), ('palm', 8.2, -6.6, 0.95, 140), ('banana', 5.0, -4.6, 0.95, 40), ('bush', -5.4, -3.2, 1.0, 0), ('rose', -8.6, -1.6, 1.1, 0), ('bush', 9.4, -2.2, 1.1, 90)]
if __name__ == '__main__':
    shot('wide', 2400, 460, (0, 5, 30), (0, 3.55, -8), 14.6, FAR + WIDE, [(-7.6, -2.0, -9.0, -5.4, 'wheat'), (2.6, 8.4, -9.4, -5.6, 'crop')], 72)
    shot('phone', 960, 330, (0, 4.6, 22), (0, 3.3, -8), 17.4, FAR + TALL, [(-3.6, 3.2, -8.6, -5.6, 'wheat')], 68)
