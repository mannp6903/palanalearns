"""Quick pictures to look at while working: python look.py out.png school home ...  Things and animals are shown with the light painted into their points."""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from kit import *
import places, things, animals
out, names = sys.argv[1], sys.argv[2:]; more = 'more' in names; names = [n for n in names if n != 'more']; step = 9.5 if hasattr(places, names[0]) else float(3.2 if names[0] in things.REPEAT or names[0] == 'busbody' else 2.1); new_scene(20); paint('lawn', '#A8D672', '#8CC360', scale=0.6)
make(Pile().add(box(120, 0.1, 80), 'lawn', 0, -0.35 if 'lake' in names else -0.1, 0), 'lawn')
def points(m, name, x):
    v, c, t = m; me = bpy.data.meshes.new(name); me.from_pydata([(a + x, -b, h) for a, h, b in v], [], t.tolist()); a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); c = c.copy(); c[:, 3] = 1; a.data.foreach_set('color', c.astype(np.float32).ravel())
    if 'glow' not in bpy.data.materials:
        g = bpy.data.materials.new('glow'); g.use_nodes = True; n = g.node_tree; n.nodes.clear(); e, o, q = n.nodes.new('ShaderNodeEmission'), n.nodes.new('ShaderNodeOutputMaterial'), n.nodes.new('ShaderNodeVertexColor'); q.layer_name = 'c'; n.links.new(q.outputs[0], e.inputs[0]); n.links.new(e.outputs[0], o.inputs[0]); e.inputs[1].default_value = 1.35
    me.materials.append(bpy.data.materials['glow']); bpy.context.collection.objects.link(bpy.data.objects.new(name, me))
for i, n in enumerate(names):
    if hasattr(places, n): p = getattr(places, n)(); make(Pile().put(p, i * step, 0, 0), n)
    else: p = things.REPEAT[n](more) if n in things.REPEAT else (things.MOVE.get(n) or animals.ANIMALS[n])(); points(lit(p, things.WIND.get(n)), n, i * step)
    print(n, p.triangles, end='  ')
w = (len(names) - 1) * step; print(); high = 5.2 if names[0] in things.REPEAT else 3
camera((w / 2 + 1, high * 1.35, high * 3.6), (w / 2, high * 0.42, -1 if step > 9 else 0), 27, int(max(1, (w + step * 1.15) / (high * 1.75)) * 420), 420) if step < 9 else camera((w / 2 + 3, 9.5, 17), (w / 2, 1.3, -2.2), 27, 440 * len(names) + 60, 520); picture(out)
