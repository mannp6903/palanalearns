# The 3D models of the village

Every model is drawn by the small programs in this folder, with Blender. Nothing was downloaded, so there is no licence to follow
and nobody to credit. The finished files lie in `public/village/`. The website needs only those: it is built without Blender.

| File | What it does |
|---|---|
| `kit.py` | Simple shapes, paint, light, and writing the `.glb` file |
| `places.py` | School, home, dairy, lake, bus stand. **Each one is its own function**, so one place can be changed alone |
| `things.py` | Trees, plants, bus, buffalo, birds, people, kite |
| `animals.py` | The eight animals a child can choose |
| `village.py` | Puts it all together, lets the sun shine on it and writes the files |
| `land.py` | The field with trees at the bottom of every page (two pictures, no 3D file) |
| `look.py` | Makes a quick picture of one model, to look at |

## Make them again

You need Python 3.13 and Blender as a Python module (free, GPL; it is a tool only and never part of the website):

```bash
python3.13 -m venv ../blender-tool && ../blender-tool/bin/pip install bpy numpy pillow
```

Then one after another, from the main folder of the project:

```bash
../blender-tool/bin/python scripts/models/village.py things
```

```bash
../blender-tool/bin/python scripts/models/village.py tall 96
```

```bash
../blender-tool/bin/python scripts/models/village.py wide 40
```

```bash
node scripts/stills.ts
```

```bash
node scripts/stills.ts places
```

```bash
../blender-tool/bin/python scripts/models/land.py
```

`things` takes some seconds. `tall` (phones) and `wide` (computers) let the sun shine on the village and take some minutes: a higher
number at the end means a cleaner picture and more time. `stills.ts` makes the still pictures that every child sees first,
and with `places` the pictures on top of the pages of Stages 0 to 3. `land.py` makes the field at the bottom of every page.

## Rules

- A phone draws fewer than 25,000 triangles, a computer fewer than 150,000. No file is over 1 MB. `tests/unit/models.test.ts` checks it.
- Where the places stand comes from `src/three/view.ts`. The names on the page use the same numbers.
- No real person, no real child. A photo of the real places may be used to look at while drawing, but it never goes into this project.
- The kite flies over the open field: never on a roof, on a road or near wires.
